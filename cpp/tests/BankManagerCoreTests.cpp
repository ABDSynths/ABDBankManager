#include <BankManager/PresetMigration.h>
#include <BankManager/PresetRandomizer.h>
#include <HardwareDrivers/CasioNibbleCodec.h>
#include <HardwareDrivers/SysExCodec.h>

#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

#define CHECK(cond)                                                           \
    do                                                                        \
    {                                                                         \
        if (!(cond))                                                          \
        {                                                                     \
            std::cerr << "FAILED: " #cond " (" << __FILE__ << ':' << __LINE__ \
                      << ")\n";                                               \
            std::abort();                                                     \
        }                                                                     \
    } while (false)

namespace
{

void testSharedSysExCodecOrders()
{
    using abd::hw::SysExCodec;

    const uint8_t raw[] = {0x81, 0x82, 0x03, 0x04, 0x05, 0x06, 0x07, 0x88};
    const std::vector<uint8_t> canonicalExpected{
        0x03, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x01, 0x08};
    const std::vector<uint8_t> korgExpected{
        0x60, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x40, 0x08};
    const std::vector<uint8_t> rawVec(std::begin(raw), std::end(raw));

    std::vector<uint8_t> packed;
    CHECK(SysExCodec::pack8to7(raw, sizeof(raw), packed));
    CHECK(packed == canonicalExpected);

    std::vector<uint8_t> korgPacked;
    CHECK(SysExCodec::pack8to7Korg(raw, sizeof(raw), korgPacked));
    CHECK(korgPacked == korgExpected);

    std::vector<uint8_t> decoded;
    CHECK(SysExCodec::unpack7to8(packed.data(), packed.size(), decoded));
    CHECK(decoded == rawVec);

    decoded.clear();
    CHECK(SysExCodec::unpack7to8Korg(korgPacked.data(), korgPacked.size(), decoded));
    CHECK(decoded == rawVec);

    std::vector<uint8_t> program(254);
    for (size_t i = 0; i < program.size(); ++i)
        program[i] = static_cast<uint8_t>(i & 0x7F);

    std::vector<uint8_t> wire;
    CHECK(SysExCodec::pack8to7Korg(program.data(), program.size(), wire));
    CHECK(wire.size() == 291);

    decoded.clear();
    CHECK(SysExCodec::unpack7to8Korg(wire.data(), wire.size(), decoded));
    CHECK(decoded == program);
}

void testSharedCasioNibbleParity()
{
    using abd::hw::CasioNibbleCodec;
    using abd::hw::NibbleOrder;

    const uint8_t raw[] = {0x00, 0x12, 0xAB, 0xFF, 0x7F};
    const std::vector<uint8_t> expected{
        0x00, 0x00, 0x01, 0x02, 0x0A, 0x0B, 0x0F, 0x0F, 0x07, 0x0F};

    std::vector<uint8_t> nibbles;
    CHECK(CasioNibbleCodec::encode(raw, sizeof(raw), nibbles, NibbleOrder::HighFirst));
    CHECK(nibbles == expected);

    std::vector<uint8_t> back;
    CHECK(CasioNibbleCodec::decode(nibbles.data(), nibbles.size(), back, NibbleOrder::HighFirst));
    CHECK(back == std::vector<uint8_t>(std::begin(raw), std::end(raw)));

    const uint8_t sumBytes[] = {0x81, 0x7E, 0x02};
    CHECK(CasioNibbleCodec::calculateChecksum(sumBytes, sizeof(sumBytes)) == 0x01);
    CHECK(CasioNibbleCodec::verifyChecksum(sumBytes, sizeof(sumBytes), 0x01));
    CHECK(!CasioNibbleCodec::verifyChecksum(sumBytes, sizeof(sumBytes), 0x02));
}

void testPresetMigrationPipeline()
{
    struct PresetState
    {
        int cutoff{10};
        std::string tag;
    };
    abd::bank::PresetMigrationPipeline<PresetState> pipeline;
    CHECK(pipeline.addStep(1, 2, [](PresetState& s, std::string&) {
        s.cutoff *= 2;
        s.tag = "v2";
        return true;
    }));
    CHECK(pipeline.addStep(2, 3, [](PresetState& s, std::string&) {
        s.cutoff += 5;
        s.tag += "+v3";
        return true;
    }));

    PresetState state;
    const auto res = pipeline.migrate(state, 1, 3);
    CHECK(res.ok);
    CHECK(res.finalVersion == 3);
    CHECK(res.stepsApplied == 2);
    CHECK(state.cutoff == 25);
    CHECK(state.tag == "v2+v3");
}

void testPresetRandomizerDeterminism()
{
    abd::bank::PresetRandomizer r1(12345u);
    abd::bank::PresetRandomizer r2(12345u);
    const std::array<abd::bank::RandomizableParam, 3> specs{{
        {0.0f, 1.0f, 0.0f, 1.0f},
        {-12.0f, 12.0f, 1.0f, 1.0f},
        {0.2f, 0.8f, 0.0f, 0.0f},
    }};
    std::array<float, 3> a{0.5f, 0.0f, 0.42f};
    std::array<float, 3> b{0.5f, 0.0f, 0.42f};
    r1.randomize(a.data(), specs.data(), specs.size());
    r2.randomize(b.data(), specs.data(), specs.size());
    CHECK(a == b);
    CHECK(a[2] == 0.42f);
}

} // namespace

int main()
{
    testSharedSysExCodecOrders();
    testSharedCasioNibbleParity();
    testPresetMigrationPipeline();
    testPresetRandomizerDeterminism();
    std::cout << "ABDBankManagerCoreTests (pure C++20): all tests passed\n";
    return 0;
}
