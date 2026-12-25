#pragma once

#include <libremidi/libremidi.hpp>

#include <algorithm>
#include <cstdint>
#include <functional>
#include <memory>
#include <mutex>
#include <string>
#include <utility>
#include <vector>

namespace abd::bankmanager::dry
{

inline std::string jsonEscape(std::string_view s)
{
    std::string out;
    out.reserve(s.size() + 8);
    for (unsigned char c : s)
    {
        if (c == '"')
            out += "\\\"";
        else if (c == '\\')
            out += "\\\\";
        else if (c == '\n')
            out += "\\n";
        else if (c == '\r')
            out += "\\r";
        else if (c == '\t')
            out += "\\t";
        else if (c >= 0x20)
            out.push_back(static_cast<char>(c));
    }
    return out;
}

inline std::string encodeBase64(const std::vector<std::uint8_t>& bytes)
{
    static constexpr char kTbl[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    std::string out;
    out.reserve(((bytes.size() + 2) / 3) * 4);
    for (std::size_t i = 0; i < bytes.size(); i += 3)
    {
        const std::uint32_t b0 = bytes[i];
        const std::uint32_t b1 = (i + 1 < bytes.size()) ? bytes[i + 1] : 0;
        const std::uint32_t b2 = (i + 2 < bytes.size()) ? bytes[i + 2] : 0;
        const std::uint32_t n  = (b0 << 16) | (b1 << 8) | b2;
        out.push_back(kTbl[(n >> 18) & 0x3F]);
        out.push_back(kTbl[(n >> 12) & 0x3F]);
        out.push_back((i + 1 < bytes.size()) ? kTbl[(n >> 6) & 0x3F] : '=');
        out.push_back((i + 2 < bytes.size()) ? kTbl[n & 0x3F] : '=');
    }
    return out;
}

inline std::vector<std::uint8_t> decodeBase64(std::string_view in)
{
    std::vector<int> dec(256, -1);
    for (int i = 0; i < 26; ++i)
    {
        dec['A' + i] = i;
        dec['a' + i] = i + 26;
    }
    for (int i = 0; i < 10; ++i) dec['0' + i] = i + 52;
    dec['+'] = 62;
    dec['/'] = 63;

    std::vector<std::uint8_t> out;
    std::uint32_t val = 0;
    int bits          = -8;
    for (unsigned char c : in)
    {
        if (dec[c] == -1) continue;
        val = (val << 6) + static_cast<std::uint32_t>(dec[c]);
        bits += 6;
        if (bits >= 0)
        {
            out.push_back(static_cast<std::uint8_t>((val >> bits) & 0xFF));
            bits -= 8;
        }
    }
    return out;
}

class DryMidiBridge
{
public:
    using SysExCallback = std::function<void(const std::string& base64Payload)>;

    std::string listPortsJson() const
    {
        libremidi::observer obs;
        const auto ins   = obs.get_input_ports();
        const auto outs  = obs.get_output_ports();
        std::string json = "{\"inputs\":[";
        for (std::size_t i = 0; i < ins.size(); ++i)
        {
            if (i > 0) json += ",";
            const auto name = jsonEscape(ins[i].display_name);
            json += "{\"identifier\":\"" + name + "\",\"name\":\"" + name + "\"}";
        }
        json += "],\"outputs\":[";
        for (std::size_t i = 0; i < outs.size(); ++i)
        {
            if (i > 0) json += ",";
            const auto name = jsonEscape(outs[i].display_name);
            json += "{\"identifier\":\"" + name + "\",\"name\":\"" + name + "\"}";
        }
        json += "]}";
        return json;
    }

    std::pair<bool, std::string> startListening(const std::string& inputName, SysExCallback onSysEx)
    {
        std::lock_guard<std::mutex> lock(mutex_);
        midiIn_.reset();
        libremidi::observer obs;
        const auto ins = obs.get_input_ports();
        if (ins.empty()) return {false, {}};

        auto chosen = ins.front();
        if (!inputName.empty())
        {
            for (const auto& p : ins)
            {
                if (p.display_name == inputName)
                {
                    chosen = p;
                    break;
                }
            }
        }

        try
        {
            midiIn_ = std::make_unique<libremidi::midi_in>(
                libremidi::input_configuration{
                    .on_message = [cb = std::move(onSysEx)](const libremidi::message& msg) {
                        if (msg.bytes.empty() || msg.bytes.front() != 0xF0) return;
                        if (cb) cb(encodeBase64(msg.bytes));
                    },
                    .ignore_sysex   = false,
                    .ignore_timing  = true,
                    .ignore_sensing = true,
                });
            if (midiIn_->open_port(chosen) != stdx::error{})
            {
                midiIn_.reset();
                return {false, {}};
            }
            return {true, chosen.display_name};
        }
        catch (...)
        {
            midiIn_.reset();
            return {false, {}};
        }
    }

    std::size_t sendBase64(const std::string& outputName, const std::string& b64, std::string& errorOut)
    {
        const auto bytes = decodeBase64(b64);
        if (bytes.empty())
        {
            errorOut = "Empty MIDI payload";
            return 0;
        }
        std::lock_guard<std::mutex> lock(mutex_);
        libremidi::observer obs;
        const auto outs = obs.get_output_ports();
        if (outs.empty())
        {
            errorOut = "No MIDI output port available";
            return 0;
        }

        auto chosen = outs.front();
        if (!outputName.empty())
        {
            for (const auto& p : outs)
            {
                if (p.display_name == outputName)
                {
                    chosen = p;
                    break;
                }
            }
        }

        try
        {
            if (!midiOut_ || activeOutName_ != chosen.display_name)
            {
                midiOut_ = std::make_unique<libremidi::midi_out>();
                if (midiOut_->open_port(chosen) != stdx::error{})
                {
                    midiOut_.reset();
                    errorOut = "Could not open MIDI output: " + chosen.display_name;
                    return 0;
                }
                activeOutName_ = chosen.display_name;
            }
            midiOut_->send_message(bytes.data(), bytes.size());
            return bytes.size();
        }
        catch (...)
        {
            midiOut_.reset();
            errorOut = "MIDI output transmission failed";
            return 0;
        }
    }

private:
    std::mutex mutex_;
    std::unique_ptr<libremidi::midi_in> midiIn_;
    std::unique_ptr<libremidi::midi_out> midiOut_;
    std::string activeOutName_;
};

} // namespace abd::bankmanager::dry
