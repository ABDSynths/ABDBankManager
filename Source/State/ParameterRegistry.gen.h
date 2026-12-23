// GENERATED FILE — DO NOT EDIT
// Source: schemas/parameters-spec.schema.v1.json
// Generator: Scripts/registry_generator.js

#pragma once

#include <array>
#include <cstdint>

namespace ABD::BankManager::ParameterRegistry
{

// Schema version
constexpr const char* kSchemaVersion    = "2.0.0";
constexpr uint32_t kParameterCount      = 342;
constexpr uint32_t kSysexParameterCount = 123;

// Parameter IDs (stable — never change these)
constexpr const char* kParam_masterVolume        = "masterVolume";
constexpr const char* kParam_synthMode           = "synthMode";
constexpr const char* kParam_voiceMode           = "voiceMode";
constexpr const char* kParam_triggerMode         = "triggerMode";
constexpr const char* kParam_keyPriority         = "keyPriority";
constexpr const char* kParam_unisonDetune        = "unisonDetune";
constexpr const char* kParam_unisonSpread        = "unisonSpread";
constexpr const char* kParam_portamentoTime      = "portamentoTime";
constexpr const char* kParam_portamentoOn        = "portamentoOn";
constexpr const char* kParam_osc1Wave            = "osc1Wave";
constexpr const char* kParam_osc1DwgsWave        = "osc1DwgsWave";
constexpr const char* kParam_osc1Ctrl1           = "osc1Ctrl1";
constexpr const char* kParam_osc1Ctrl2           = "osc1Ctrl2";
constexpr const char* kParam_osc2Wave            = "osc2Wave";
constexpr const char* kParam_osc2ModType         = "osc2ModType";
constexpr const char* kParam_osc2Semitone        = "osc2Semitone";
constexpr const char* kParam_osc2Tune            = "osc2Tune";
constexpr const char* kParam_mixOsc1Level        = "mixOsc1Level";
constexpr const char* kParam_mixOsc2Level        = "mixOsc2Level";
constexpr const char* kParam_mixNoiseLevel       = "mixNoiseLevel";
constexpr const char* kParam_filterType          = "filterType";
constexpr const char* kParam_filterCutoff        = "filterCutoff";
constexpr const char* kParam_filterResonance     = "filterResonance";
constexpr const char* kParam_filterEg1Int        = "filterEg1Int";
constexpr const char* kParam_filterKeyTrack      = "filterKeyTrack";
constexpr const char* kParam_ampLevel            = "ampLevel";
constexpr const char* kParam_ampPan              = "ampPan";
constexpr const char* kParam_ampDistortion       = "ampDistortion";
constexpr const char* kParam_ampKeyTrack         = "ampKeyTrack";
constexpr const char* kParam_eg1Attack           = "eg1Attack";
constexpr const char* kParam_eg1Decay            = "eg1Decay";
constexpr const char* kParam_eg1Sustain          = "eg1Sustain";
constexpr const char* kParam_eg1Release          = "eg1Release";
constexpr const char* kParam_eg1Reset            = "eg1Reset";
constexpr const char* kParam_eg2Attack           = "eg2Attack";
constexpr const char* kParam_eg2Decay            = "eg2Decay";
constexpr const char* kParam_eg2Sustain          = "eg2Sustain";
constexpr const char* kParam_eg2Release          = "eg2Release";
constexpr const char* kParam_eg2Reset            = "eg2Reset";
constexpr const char* kParam_lfo1Wave            = "lfo1Wave";
constexpr const char* kParam_lfo1Freq            = "lfo1Freq";
constexpr const char* kParam_lfo1KeySync         = "lfo1KeySync";
constexpr const char* kParam_lfo1TempoSync       = "lfo1TempoSync";
constexpr const char* kParam_lfo1SyncNote        = "lfo1SyncNote";
constexpr const char* kParam_lfo2Wave            = "lfo2Wave";
constexpr const char* kParam_lfo2Freq            = "lfo2Freq";
constexpr const char* kParam_lfo2KeySync         = "lfo2KeySync";
constexpr const char* kParam_lfo2TempoSync       = "lfo2TempoSync";
constexpr const char* kParam_lfo2SyncNote        = "lfo2SyncNote";
constexpr const char* kParam_eqLowFreq           = "eqLowFreq";
constexpr const char* kParam_eqLowGain           = "eqLowGain";
constexpr const char* kParam_eqHighFreq          = "eqHighFreq";
constexpr const char* kParam_eqHighGain          = "eqHighGain";
constexpr const char* kParam_modFxOn             = "modFxOn";
constexpr const char* kParam_modFxType           = "modFxType";
constexpr const char* kParam_modFxSpeed          = "modFxSpeed";
constexpr const char* kParam_modFxDepth          = "modFxDepth";
constexpr const char* kParam_modFxFeedback       = "modFxFeedback";
constexpr const char* kParam_delayOn             = "delayOn";
constexpr const char* kParam_delayType           = "delayType";
constexpr const char* kParam_delayTime           = "delayTime";
constexpr const char* kParam_delayDepth          = "delayDepth";
constexpr const char* kParam_delayFeedback       = "delayFeedback";
constexpr const char* kParam_delayTempoSync      = "delayTempoSync";
constexpr const char* kParam_delaySyncNote       = "delaySyncNote";
constexpr const char* kParam_arpOn               = "arpOn";
constexpr const char* kParam_arpType             = "arpType";
constexpr const char* kParam_arpRange            = "arpRange";
constexpr const char* kParam_arpGate             = "arpGate";
constexpr const char* kParam_arpLatch            = "arpLatch";
constexpr const char* kParam_arpResolution       = "arpResolution";
constexpr const char* kParam_arpSwing            = "arpSwing";
constexpr const char* kParam_arpKeySync          = "arpKeySync";
constexpr const char* kParam_arpTarget           = "arpTarget";
constexpr const char* kParam_arpLastStep         = "arpLastStep";
constexpr const char* kParam_arpStep1            = "arpStep1";
constexpr const char* kParam_arpStep2            = "arpStep2";
constexpr const char* kParam_arpStep3            = "arpStep3";
constexpr const char* kParam_arpStep4            = "arpStep4";
constexpr const char* kParam_arpStep5            = "arpStep5";
constexpr const char* kParam_arpStep6            = "arpStep6";
constexpr const char* kParam_arpStep7            = "arpStep7";
constexpr const char* kParam_arpStep8            = "arpStep8";
constexpr const char* kParam_modSeqResolution    = "modSeqResolution";
constexpr const char* kParam_assignablePedal     = "assignablePedal";
constexpr const char* kParam_assignableSwitch    = "assignableSwitch";
constexpr const char* kParam_patch1Source        = "patch1Source";
constexpr const char* kParam_patch1Destination   = "patch1Destination";
constexpr const char* kParam_patch1Intensity     = "patch1Intensity";
constexpr const char* kParam_patch2Source        = "patch2Source";
constexpr const char* kParam_patch2Destination   = "patch2Destination";
constexpr const char* kParam_patch2Intensity     = "patch2Intensity";
constexpr const char* kParam_patch3Source        = "patch3Source";
constexpr const char* kParam_patch3Destination   = "patch3Destination";
constexpr const char* kParam_patch3Intensity     = "patch3Intensity";
constexpr const char* kParam_patch4Source        = "patch4Source";
constexpr const char* kParam_patch4Destination   = "patch4Destination";
constexpr const char* kParam_patch4Intensity     = "patch4Intensity";
constexpr const char* kParam_modSeqOn            = "modSeqOn";
constexpr const char* kParam_modSeqType          = "modSeqType";
constexpr const char* kParam_synthVocoderMode    = "synthVocoderMode";
constexpr const char* kParam_vocoderCarrierSrc   = "vocoderCarrierSrc";
constexpr const char* kParam_vocoderFormantShift = "vocoderFormantShift";
constexpr const char* kParam_vocoderHpfLevel     = "vocoderHpfLevel";
constexpr const char* kParam_vocoderGateSense    = "vocoderGateSense";
constexpr const char* kParam_vocoderDirectLevel  = "vocoderDirectLevel";
constexpr const char* kParam_vocoderBandLevel1   = "vocoderBandLevel1";
constexpr const char* kParam_vocoderBandLevel2   = "vocoderBandLevel2";
constexpr const char* kParam_vocoderBandLevel3   = "vocoderBandLevel3";
constexpr const char* kParam_vocoderBandLevel4   = "vocoderBandLevel4";
constexpr const char* kParam_vocoderBandLevel5   = "vocoderBandLevel5";
constexpr const char* kParam_vocoderBandLevel6   = "vocoderBandLevel6";
constexpr const char* kParam_vocoderBandLevel7   = "vocoderBandLevel7";
constexpr const char* kParam_vocoderBandLevel8   = "vocoderBandLevel8";
constexpr const char* kParam_vocoderBandLevel9   = "vocoderBandLevel9";
constexpr const char* kParam_vocoderBandLevel10  = "vocoderBandLevel10";
constexpr const char* kParam_vocoderBandLevel11  = "vocoderBandLevel11";
constexpr const char* kParam_vocoderBandLevel12  = "vocoderBandLevel12";
constexpr const char* kParam_vocoderBandLevel13  = "vocoderBandLevel13";
constexpr const char* kParam_vocoderBandLevel14  = "vocoderBandLevel14";
constexpr const char* kParam_vocoderBandLevel15  = "vocoderBandLevel15";
constexpr const char* kParam_vocoderBandLevel16  = "vocoderBandLevel16";
constexpr const char* kParam_timbreMode          = "timbreMode";
constexpr const char* kParam_timbreVoices        = "timbreVoices";
constexpr const char* kParam_splitPoint          = "splitPoint";
constexpr const char* kParam_scaleKey            = "scaleKey";
constexpr const char* kParam_scaleType           = "scaleType";
constexpr const char* kParam_filterVelo          = "filterVelo";
constexpr const char* kParam_ampVelo             = "ampVelo";
constexpr const char* kParam_seqLastStep         = "seqLastStep";
constexpr const char* kParam_seqRunMode          = "seqRunMode";
constexpr const char* kParam_seqKeySync          = "seqKeySync";
constexpr const char* kParam_seq1Dest            = "seq1Dest";
constexpr const char* kParam_seq1Motion          = "seq1Motion";
constexpr const char* kParam_seq1Step1           = "seq1Step1";
constexpr const char* kParam_seq1Step2           = "seq1Step2";
constexpr const char* kParam_seq1Step3           = "seq1Step3";
constexpr const char* kParam_seq1Step4           = "seq1Step4";
constexpr const char* kParam_seq1Step5           = "seq1Step5";
constexpr const char* kParam_seq1Step6           = "seq1Step6";
constexpr const char* kParam_seq1Step7           = "seq1Step7";
constexpr const char* kParam_seq1Step8           = "seq1Step8";
constexpr const char* kParam_seq1Step9           = "seq1Step9";
constexpr const char* kParam_seq1Step10          = "seq1Step10";
constexpr const char* kParam_seq1Step11          = "seq1Step11";
constexpr const char* kParam_seq1Step12          = "seq1Step12";
constexpr const char* kParam_seq1Step13          = "seq1Step13";
constexpr const char* kParam_seq1Step14          = "seq1Step14";
constexpr const char* kParam_seq1Step15          = "seq1Step15";
constexpr const char* kParam_seq1Step16          = "seq1Step16";
constexpr const char* kParam_seq2Dest            = "seq2Dest";
constexpr const char* kParam_seq2Motion          = "seq2Motion";
constexpr const char* kParam_seq2Step1           = "seq2Step1";
constexpr const char* kParam_seq2Step2           = "seq2Step2";
constexpr const char* kParam_seq2Step3           = "seq2Step3";
constexpr const char* kParam_seq2Step4           = "seq2Step4";
constexpr const char* kParam_seq2Step5           = "seq2Step5";
constexpr const char* kParam_seq2Step6           = "seq2Step6";
constexpr const char* kParam_seq2Step7           = "seq2Step7";
constexpr const char* kParam_seq2Step8           = "seq2Step8";
constexpr const char* kParam_seq2Step9           = "seq2Step9";
constexpr const char* kParam_seq2Step10          = "seq2Step10";
constexpr const char* kParam_seq2Step11          = "seq2Step11";
constexpr const char* kParam_seq2Step12          = "seq2Step12";
constexpr const char* kParam_seq2Step13          = "seq2Step13";
constexpr const char* kParam_seq2Step14          = "seq2Step14";
constexpr const char* kParam_seq2Step15          = "seq2Step15";
constexpr const char* kParam_seq2Step16          = "seq2Step16";
constexpr const char* kParam_seq3Dest            = "seq3Dest";
constexpr const char* kParam_seq3Motion          = "seq3Motion";
constexpr const char* kParam_seq3Step1           = "seq3Step1";
constexpr const char* kParam_seq3Step2           = "seq3Step2";
constexpr const char* kParam_seq3Step3           = "seq3Step3";
constexpr const char* kParam_seq3Step4           = "seq3Step4";
constexpr const char* kParam_seq3Step5           = "seq3Step5";
constexpr const char* kParam_seq3Step6           = "seq3Step6";
constexpr const char* kParam_seq3Step7           = "seq3Step7";
constexpr const char* kParam_seq3Step8           = "seq3Step8";
constexpr const char* kParam_seq3Step9           = "seq3Step9";
constexpr const char* kParam_seq3Step10          = "seq3Step10";
constexpr const char* kParam_seq3Step11          = "seq3Step11";
constexpr const char* kParam_seq3Step12          = "seq3Step12";
constexpr const char* kParam_seq3Step13          = "seq3Step13";
constexpr const char* kParam_seq3Step14          = "seq3Step14";
constexpr const char* kParam_seq3Step15          = "seq3Step15";
constexpr const char* kParam_seq3Step16          = "seq3Step16";
constexpr const char* kParam_t2VoiceMode         = "t2VoiceMode";
constexpr const char* kParam_t2TriggerMode       = "t2TriggerMode";
constexpr const char* kParam_t2KeyPriority       = "t2KeyPriority";
constexpr const char* kParam_t2UnisonDetune      = "t2UnisonDetune";
constexpr const char* kParam_t2PortamentoTime    = "t2PortamentoTime";
constexpr const char* kParam_t2Osc1Wave          = "t2Osc1Wave";
constexpr const char* kParam_t2Osc1DwgsWave      = "t2Osc1DwgsWave";
constexpr const char* kParam_t2Osc1Ctrl1         = "t2Osc1Ctrl1";
constexpr const char* kParam_t2Osc1Ctrl2         = "t2Osc1Ctrl2";
constexpr const char* kParam_t2Osc2Wave          = "t2Osc2Wave";
constexpr const char* kParam_t2Osc2ModType       = "t2Osc2ModType";
constexpr const char* kParam_t2Osc2Semitone      = "t2Osc2Semitone";
constexpr const char* kParam_t2Osc2Tune          = "t2Osc2Tune";
constexpr const char* kParam_t2MixOsc1Level      = "t2MixOsc1Level";
constexpr const char* kParam_t2MixOsc2Level      = "t2MixOsc2Level";
constexpr const char* kParam_t2MixNoiseLevel     = "t2MixNoiseLevel";
constexpr const char* kParam_t2FilterType        = "t2FilterType";
constexpr const char* kParam_t2FilterCutoff      = "t2FilterCutoff";
constexpr const char* kParam_t2FilterResonance   = "t2FilterResonance";
constexpr const char* kParam_t2FilterEg1Int      = "t2FilterEg1Int";
constexpr const char* kParam_t2FilterKeyTrack    = "t2FilterKeyTrack";
constexpr const char* kParam_t2FilterVelo        = "t2FilterVelo";
constexpr const char* kParam_t2AmpLevel          = "t2AmpLevel";
constexpr const char* kParam_t2AmpPan            = "t2AmpPan";
constexpr const char* kParam_t2AmpDistortion     = "t2AmpDistortion";
constexpr const char* kParam_t2AmpKeyTrack       = "t2AmpKeyTrack";
constexpr const char* kParam_t2AmpVelo           = "t2AmpVelo";
constexpr const char* kParam_t2Eg1Attack         = "t2Eg1Attack";
constexpr const char* kParam_t2Eg1Decay          = "t2Eg1Decay";
constexpr const char* kParam_t2Eg1Sustain        = "t2Eg1Sustain";
constexpr const char* kParam_t2Eg1Release        = "t2Eg1Release";
constexpr const char* kParam_t2Eg1Reset          = "t2Eg1Reset";
constexpr const char* kParam_t2Eg2Attack         = "t2Eg2Attack";
constexpr const char* kParam_t2Eg2Decay          = "t2Eg2Decay";
constexpr const char* kParam_t2Eg2Sustain        = "t2Eg2Sustain";
constexpr const char* kParam_t2Eg2Release        = "t2Eg2Release";
constexpr const char* kParam_t2Eg2Reset          = "t2Eg2Reset";
constexpr const char* kParam_t2Lfo1Wave          = "t2Lfo1Wave";
constexpr const char* kParam_t2Lfo1Freq          = "t2Lfo1Freq";
constexpr const char* kParam_t2Lfo1KeySync       = "t2Lfo1KeySync";
constexpr const char* kParam_t2Lfo1TempoSync     = "t2Lfo1TempoSync";
constexpr const char* kParam_t2Lfo1SyncNote      = "t2Lfo1SyncNote";
constexpr const char* kParam_t2Lfo2Wave          = "t2Lfo2Wave";
constexpr const char* kParam_t2Lfo2Freq          = "t2Lfo2Freq";
constexpr const char* kParam_t2Lfo2KeySync       = "t2Lfo2KeySync";
constexpr const char* kParam_t2Lfo2TempoSync     = "t2Lfo2TempoSync";
constexpr const char* kParam_t2Lfo2SyncNote      = "t2Lfo2SyncNote";
constexpr const char* kParam_t2Patch1Source      = "t2Patch1Source";
constexpr const char* kParam_t2Patch1Destination = "t2Patch1Destination";
constexpr const char* kParam_t2Patch1Intensity   = "t2Patch1Intensity";
constexpr const char* kParam_t2Patch2Source      = "t2Patch2Source";
constexpr const char* kParam_t2Patch2Destination = "t2Patch2Destination";
constexpr const char* kParam_t2Patch2Intensity   = "t2Patch2Intensity";
constexpr const char* kParam_t2Patch3Source      = "t2Patch3Source";
constexpr const char* kParam_t2Patch3Destination = "t2Patch3Destination";
constexpr const char* kParam_t2Patch3Intensity   = "t2Patch3Intensity";
constexpr const char* kParam_t2Patch4Source      = "t2Patch4Source";
constexpr const char* kParam_t2Patch4Destination = "t2Patch4Destination";
constexpr const char* kParam_t2Patch4Intensity   = "t2Patch4Intensity";
constexpr const char* kParam_t2ModSeqOn          = "t2ModSeqOn";
constexpr const char* kParam_t2ModSeqType        = "t2ModSeqType";
constexpr const char* kParam_t2ModSeqResolution  = "t2ModSeqResolution";
constexpr const char* kParam_t2SeqLastStep       = "t2SeqLastStep";
constexpr const char* kParam_t2SeqRunMode        = "t2SeqRunMode";
constexpr const char* kParam_t2SeqKeySync        = "t2SeqKeySync";
constexpr const char* kParam_t2Seq1Dest          = "t2Seq1Dest";
constexpr const char* kParam_t2Seq1Motion        = "t2Seq1Motion";
constexpr const char* kParam_t2Seq1Step1         = "t2Seq1Step1";
constexpr const char* kParam_t2Seq1Step2         = "t2Seq1Step2";
constexpr const char* kParam_t2Seq1Step3         = "t2Seq1Step3";
constexpr const char* kParam_t2Seq1Step4         = "t2Seq1Step4";
constexpr const char* kParam_t2Seq1Step5         = "t2Seq1Step5";
constexpr const char* kParam_t2Seq1Step6         = "t2Seq1Step6";
constexpr const char* kParam_t2Seq1Step7         = "t2Seq1Step7";
constexpr const char* kParam_t2Seq1Step8         = "t2Seq1Step8";
constexpr const char* kParam_t2Seq1Step9         = "t2Seq1Step9";
constexpr const char* kParam_t2Seq1Step10        = "t2Seq1Step10";
constexpr const char* kParam_t2Seq1Step11        = "t2Seq1Step11";
constexpr const char* kParam_t2Seq1Step12        = "t2Seq1Step12";
constexpr const char* kParam_t2Seq1Step13        = "t2Seq1Step13";
constexpr const char* kParam_t2Seq1Step14        = "t2Seq1Step14";
constexpr const char* kParam_t2Seq1Step15        = "t2Seq1Step15";
constexpr const char* kParam_t2Seq1Step16        = "t2Seq1Step16";
constexpr const char* kParam_t2Seq2Dest          = "t2Seq2Dest";
constexpr const char* kParam_t2Seq2Motion        = "t2Seq2Motion";
constexpr const char* kParam_t2Seq2Step1         = "t2Seq2Step1";
constexpr const char* kParam_t2Seq2Step2         = "t2Seq2Step2";
constexpr const char* kParam_t2Seq2Step3         = "t2Seq2Step3";
constexpr const char* kParam_t2Seq2Step4         = "t2Seq2Step4";
constexpr const char* kParam_t2Seq2Step5         = "t2Seq2Step5";
constexpr const char* kParam_t2Seq2Step6         = "t2Seq2Step6";
constexpr const char* kParam_t2Seq2Step7         = "t2Seq2Step7";
constexpr const char* kParam_t2Seq2Step8         = "t2Seq2Step8";
constexpr const char* kParam_t2Seq2Step9         = "t2Seq2Step9";
constexpr const char* kParam_t2Seq2Step10        = "t2Seq2Step10";
constexpr const char* kParam_t2Seq2Step11        = "t2Seq2Step11";
constexpr const char* kParam_t2Seq2Step12        = "t2Seq2Step12";
constexpr const char* kParam_t2Seq2Step13        = "t2Seq2Step13";
constexpr const char* kParam_t2Seq2Step14        = "t2Seq2Step14";
constexpr const char* kParam_t2Seq2Step15        = "t2Seq2Step15";
constexpr const char* kParam_t2Seq2Step16        = "t2Seq2Step16";
constexpr const char* kParam_t2Seq3Dest          = "t2Seq3Dest";
constexpr const char* kParam_t2Seq3Motion        = "t2Seq3Motion";
constexpr const char* kParam_t2Seq3Step1         = "t2Seq3Step1";
constexpr const char* kParam_t2Seq3Step2         = "t2Seq3Step2";
constexpr const char* kParam_t2Seq3Step3         = "t2Seq3Step3";
constexpr const char* kParam_t2Seq3Step4         = "t2Seq3Step4";
constexpr const char* kParam_t2Seq3Step5         = "t2Seq3Step5";
constexpr const char* kParam_t2Seq3Step6         = "t2Seq3Step6";
constexpr const char* kParam_t2Seq3Step7         = "t2Seq3Step7";
constexpr const char* kParam_t2Seq3Step8         = "t2Seq3Step8";
constexpr const char* kParam_t2Seq3Step9         = "t2Seq3Step9";
constexpr const char* kParam_t2Seq3Step10        = "t2Seq3Step10";
constexpr const char* kParam_t2Seq3Step11        = "t2Seq3Step11";
constexpr const char* kParam_t2Seq3Step12        = "t2Seq3Step12";
constexpr const char* kParam_t2Seq3Step13        = "t2Seq3Step13";
constexpr const char* kParam_t2Seq3Step14        = "t2Seq3Step14";
constexpr const char* kParam_t2Seq3Step15        = "t2Seq3Step15";
constexpr const char* kParam_t2Seq3Step16        = "t2Seq3Step16";
constexpr const char* kParam_vocoderHpfGate      = "vocoderHpfGate";
constexpr const char* kParam_vocoderThreshold    = "vocoderThreshold";
constexpr const char* kParam_vocoderCutoff       = "vocoderCutoff";
constexpr const char* kParam_vocoderResonance    = "vocoderResonance";
constexpr const char* kParam_vocoderModSource    = "vocoderModSource";
constexpr const char* kParam_vocoderModInt       = "vocoderModInt";
constexpr const char* kParam_vocoderEfSense      = "vocoderEfSense";
constexpr const char* kParam_vocoderHold         = "vocoderHold";
constexpr const char* kParam_vocoderBandPan1     = "vocoderBandPan1";
constexpr const char* kParam_vocoderBandPan2     = "vocoderBandPan2";
constexpr const char* kParam_vocoderBandPan3     = "vocoderBandPan3";
constexpr const char* kParam_vocoderBandPan4     = "vocoderBandPan4";
constexpr const char* kParam_vocoderBandPan5     = "vocoderBandPan5";
constexpr const char* kParam_vocoderBandPan6     = "vocoderBandPan6";
constexpr const char* kParam_vocoderBandPan7     = "vocoderBandPan7";
constexpr const char* kParam_vocoderBandPan8     = "vocoderBandPan8";
constexpr const char* kParam_vocoderBandPan9     = "vocoderBandPan9";
constexpr const char* kParam_vocoderBandPan10    = "vocoderBandPan10";
constexpr const char* kParam_vocoderBandPan11    = "vocoderBandPan11";
constexpr const char* kParam_vocoderBandPan12    = "vocoderBandPan12";
constexpr const char* kParam_vocoderBandPan13    = "vocoderBandPan13";
constexpr const char* kParam_vocoderBandPan14    = "vocoderBandPan14";
constexpr const char* kParam_vocoderBandPan15    = "vocoderBandPan15";
constexpr const char* kParam_vocoderBandPan16    = "vocoderBandPan16";
constexpr const char* kParam_pitchTranspose      = "pitchTranspose";
constexpr const char* kParam_pitchTune           = "pitchTune";
constexpr const char* kParam_pitchBendRange      = "pitchBendRange";
constexpr const char* kParam_vibratoInt          = "vibratoInt";
constexpr const char* kParam_ampGate             = "ampGate";
constexpr const char* kParam_t2PitchTranspose    = "t2PitchTranspose";
constexpr const char* kParam_t2PitchTune         = "t2PitchTune";
constexpr const char* kParam_t2PitchBendRange    = "t2PitchBendRange";
constexpr const char* kParam_t2VibratoInt        = "t2VibratoInt";
constexpr const char* kParam_t2AmpGate           = "t2AmpGate";
constexpr const char* kParam_t2PortamentoOn      = "t2PortamentoOn";
constexpr const char* kParam_t2UnisonSpread      = "t2UnisonSpread";
constexpr const char* kParam_kbdOctave           = "kbdOctave";

// Parameter lookup by index
inline const char* getParamId(uint32_t index)
{
    static constexpr const char* ids[] = {
        "masterVolume",
        "synthMode",
        "voiceMode",
        "triggerMode",
        "keyPriority",
        "unisonDetune",
        "unisonSpread",
        "portamentoTime",
        "portamentoOn",
        "osc1Wave",
        "osc1DwgsWave",
        "osc1Ctrl1",
        "osc1Ctrl2",
        "osc2Wave",
        "osc2ModType",
        "osc2Semitone",
        "osc2Tune",
        "mixOsc1Level",
        "mixOsc2Level",
        "mixNoiseLevel",
        "filterType",
        "filterCutoff",
        "filterResonance",
        "filterEg1Int",
        "filterKeyTrack",
        "ampLevel",
        "ampPan",
        "ampDistortion",
        "ampKeyTrack",
        "eg1Attack",
        "eg1Decay",
        "eg1Sustain",
        "eg1Release",
        "eg1Reset",
        "eg2Attack",
        "eg2Decay",
        "eg2Sustain",
        "eg2Release",
        "eg2Reset",
        "lfo1Wave",
        "lfo1Freq",
        "lfo1KeySync",
        "lfo1TempoSync",
        "lfo1SyncNote",
        "lfo2Wave",
        "lfo2Freq",
        "lfo2KeySync",
        "lfo2TempoSync",
        "lfo2SyncNote",
        "eqLowFreq",
        "eqLowGain",
        "eqHighFreq",
        "eqHighGain",
        "modFxOn",
        "modFxType",
        "modFxSpeed",
        "modFxDepth",
        "modFxFeedback",
        "delayOn",
        "delayType",
        "delayTime",
        "delayDepth",
        "delayFeedback",
        "delayTempoSync",
        "delaySyncNote",
        "arpOn",
        "arpType",
        "arpRange",
        "arpGate",
        "arpLatch",
        "arpResolution",
        "arpSwing",
        "arpKeySync",
        "arpTarget",
        "arpLastStep",
        "arpStep1",
        "arpStep2",
        "arpStep3",
        "arpStep4",
        "arpStep5",
        "arpStep6",
        "arpStep7",
        "arpStep8",
        "modSeqResolution",
        "assignablePedal",
        "assignableSwitch",
        "patch1Source",
        "patch1Destination",
        "patch1Intensity",
        "patch2Source",
        "patch2Destination",
        "patch2Intensity",
        "patch3Source",
        "patch3Destination",
        "patch3Intensity",
        "patch4Source",
        "patch4Destination",
        "patch4Intensity",
        "modSeqOn",
        "modSeqType",
        "synthVocoderMode",
        "vocoderCarrierSrc",
        "vocoderFormantShift",
        "vocoderHpfLevel",
        "vocoderGateSense",
        "vocoderDirectLevel",
        "vocoderBandLevel1",
        "vocoderBandLevel2",
        "vocoderBandLevel3",
        "vocoderBandLevel4",
        "vocoderBandLevel5",
        "vocoderBandLevel6",
        "vocoderBandLevel7",
        "vocoderBandLevel8",
        "vocoderBandLevel9",
        "vocoderBandLevel10",
        "vocoderBandLevel11",
        "vocoderBandLevel12",
        "vocoderBandLevel13",
        "vocoderBandLevel14",
        "vocoderBandLevel15",
        "vocoderBandLevel16",
        "timbreMode",
        "timbreVoices",
        "splitPoint",
        "scaleKey",
        "scaleType",
        "filterVelo",
        "ampVelo",
        "seqLastStep",
        "seqRunMode",
        "seqKeySync",
        "seq1Dest",
        "seq1Motion",
        "seq1Step1",
        "seq1Step2",
        "seq1Step3",
        "seq1Step4",
        "seq1Step5",
        "seq1Step6",
        "seq1Step7",
        "seq1Step8",
        "seq1Step9",
        "seq1Step10",
        "seq1Step11",
        "seq1Step12",
        "seq1Step13",
        "seq1Step14",
        "seq1Step15",
        "seq1Step16",
        "seq2Dest",
        "seq2Motion",
        "seq2Step1",
        "seq2Step2",
        "seq2Step3",
        "seq2Step4",
        "seq2Step5",
        "seq2Step6",
        "seq2Step7",
        "seq2Step8",
        "seq2Step9",
        "seq2Step10",
        "seq2Step11",
        "seq2Step12",
        "seq2Step13",
        "seq2Step14",
        "seq2Step15",
        "seq2Step16",
        "seq3Dest",
        "seq3Motion",
        "seq3Step1",
        "seq3Step2",
        "seq3Step3",
        "seq3Step4",
        "seq3Step5",
        "seq3Step6",
        "seq3Step7",
        "seq3Step8",
        "seq3Step9",
        "seq3Step10",
        "seq3Step11",
        "seq3Step12",
        "seq3Step13",
        "seq3Step14",
        "seq3Step15",
        "seq3Step16",
        "t2VoiceMode",
        "t2TriggerMode",
        "t2KeyPriority",
        "t2UnisonDetune",
        "t2PortamentoTime",
        "t2Osc1Wave",
        "t2Osc1DwgsWave",
        "t2Osc1Ctrl1",
        "t2Osc1Ctrl2",
        "t2Osc2Wave",
        "t2Osc2ModType",
        "t2Osc2Semitone",
        "t2Osc2Tune",
        "t2MixOsc1Level",
        "t2MixOsc2Level",
        "t2MixNoiseLevel",
        "t2FilterType",
        "t2FilterCutoff",
        "t2FilterResonance",
        "t2FilterEg1Int",
        "t2FilterKeyTrack",
        "t2FilterVelo",
        "t2AmpLevel",
        "t2AmpPan",
        "t2AmpDistortion",
        "t2AmpKeyTrack",
        "t2AmpVelo",
        "t2Eg1Attack",
        "t2Eg1Decay",
        "t2Eg1Sustain",
        "t2Eg1Release",
        "t2Eg1Reset",
        "t2Eg2Attack",
        "t2Eg2Decay",
        "t2Eg2Sustain",
        "t2Eg2Release",
        "t2Eg2Reset",
        "t2Lfo1Wave",
        "t2Lfo1Freq",
        "t2Lfo1KeySync",
        "t2Lfo1TempoSync",
        "t2Lfo1SyncNote",
        "t2Lfo2Wave",
        "t2Lfo2Freq",
        "t2Lfo2KeySync",
        "t2Lfo2TempoSync",
        "t2Lfo2SyncNote",
        "t2Patch1Source",
        "t2Patch1Destination",
        "t2Patch1Intensity",
        "t2Patch2Source",
        "t2Patch2Destination",
        "t2Patch2Intensity",
        "t2Patch3Source",
        "t2Patch3Destination",
        "t2Patch3Intensity",
        "t2Patch4Source",
        "t2Patch4Destination",
        "t2Patch4Intensity",
        "t2ModSeqOn",
        "t2ModSeqType",
        "t2ModSeqResolution",
        "t2SeqLastStep",
        "t2SeqRunMode",
        "t2SeqKeySync",
        "t2Seq1Dest",
        "t2Seq1Motion",
        "t2Seq1Step1",
        "t2Seq1Step2",
        "t2Seq1Step3",
        "t2Seq1Step4",
        "t2Seq1Step5",
        "t2Seq1Step6",
        "t2Seq1Step7",
        "t2Seq1Step8",
        "t2Seq1Step9",
        "t2Seq1Step10",
        "t2Seq1Step11",
        "t2Seq1Step12",
        "t2Seq1Step13",
        "t2Seq1Step14",
        "t2Seq1Step15",
        "t2Seq1Step16",
        "t2Seq2Dest",
        "t2Seq2Motion",
        "t2Seq2Step1",
        "t2Seq2Step2",
        "t2Seq2Step3",
        "t2Seq2Step4",
        "t2Seq2Step5",
        "t2Seq2Step6",
        "t2Seq2Step7",
        "t2Seq2Step8",
        "t2Seq2Step9",
        "t2Seq2Step10",
        "t2Seq2Step11",
        "t2Seq2Step12",
        "t2Seq2Step13",
        "t2Seq2Step14",
        "t2Seq2Step15",
        "t2Seq2Step16",
        "t2Seq3Dest",
        "t2Seq3Motion",
        "t2Seq3Step1",
        "t2Seq3Step2",
        "t2Seq3Step3",
        "t2Seq3Step4",
        "t2Seq3Step5",
        "t2Seq3Step6",
        "t2Seq3Step7",
        "t2Seq3Step8",
        "t2Seq3Step9",
        "t2Seq3Step10",
        "t2Seq3Step11",
        "t2Seq3Step12",
        "t2Seq3Step13",
        "t2Seq3Step14",
        "t2Seq3Step15",
        "t2Seq3Step16",
        "vocoderHpfGate",
        "vocoderThreshold",
        "vocoderCutoff",
        "vocoderResonance",
        "vocoderModSource",
        "vocoderModInt",
        "vocoderEfSense",
        "vocoderHold",
        "vocoderBandPan1",
        "vocoderBandPan2",
        "vocoderBandPan3",
        "vocoderBandPan4",
        "vocoderBandPan5",
        "vocoderBandPan6",
        "vocoderBandPan7",
        "vocoderBandPan8",
        "vocoderBandPan9",
        "vocoderBandPan10",
        "vocoderBandPan11",
        "vocoderBandPan12",
        "vocoderBandPan13",
        "vocoderBandPan14",
        "vocoderBandPan15",
        "vocoderBandPan16",
        "pitchTranspose",
        "pitchTune",
        "pitchBendRange",
        "vibratoInt",
        "ampGate",
        "t2PitchTranspose",
        "t2PitchTune",
        "t2PitchBendRange",
        "t2VibratoInt",
        "t2AmpGate",
        "t2PortamentoOn",
        "t2UnisonSpread",
        "kbdOctave"};
    return (index < kParameterCount) ? ids[index] : nullptr;
}

// Sysex offset lookup (only for parameters with sysex=true)
inline int getSysexOffset(const char* paramId)
{
    if (strcmp(paramId, "timbreMode") == 0) return 0;
    if (strcmp(paramId, "timbreVoices") == 0) return 1;
    if (strcmp(paramId, "splitPoint") == 0) return 2;
    if (strcmp(paramId, "scaleKey") == 0) return 3;
    if (strcmp(paramId, "scaleType") == 0) return 4;
    if (strcmp(paramId, "filterVelo") == 0) return 5;
    if (strcmp(paramId, "ampVelo") == 0) return 6;
    if (strcmp(paramId, "seqLastStep") == 0) return 7;
    if (strcmp(paramId, "seqRunMode") == 0) return 8;
    if (strcmp(paramId, "seqKeySync") == 0) return 9;
    if (strcmp(paramId, "seq1Dest") == 0) return 10;
    if (strcmp(paramId, "seq1Motion") == 0) return 11;
    if (strcmp(paramId, "seq1Step1") == 0) return 12;
    if (strcmp(paramId, "seq1Step2") == 0) return 13;
    if (strcmp(paramId, "seq1Step3") == 0) return 14;
    if (strcmp(paramId, "seq1Step4") == 0) return 15;
    if (strcmp(paramId, "seq1Step5") == 0) return 16;
    if (strcmp(paramId, "seq1Step6") == 0) return 17;
    if (strcmp(paramId, "seq1Step7") == 0) return 18;
    if (strcmp(paramId, "seq1Step8") == 0) return 19;
    if (strcmp(paramId, "seq1Step9") == 0) return 20;
    if (strcmp(paramId, "seq1Step10") == 0) return 21;
    if (strcmp(paramId, "seq1Step11") == 0) return 22;
    if (strcmp(paramId, "seq1Step12") == 0) return 23;
    if (strcmp(paramId, "seq1Step13") == 0) return 24;
    if (strcmp(paramId, "seq1Step14") == 0) return 25;
    if (strcmp(paramId, "seq1Step15") == 0) return 26;
    if (strcmp(paramId, "seq1Step16") == 0) return 27;
    if (strcmp(paramId, "seq2Dest") == 0) return 28;
    if (strcmp(paramId, "seq2Motion") == 0) return 29;
    if (strcmp(paramId, "seq2Step1") == 0) return 30;
    if (strcmp(paramId, "seq2Step2") == 0) return 31;
    if (strcmp(paramId, "seq2Step3") == 0) return 32;
    if (strcmp(paramId, "seq2Step4") == 0) return 33;
    if (strcmp(paramId, "seq2Step5") == 0) return 34;
    if (strcmp(paramId, "seq2Step6") == 0) return 35;
    if (strcmp(paramId, "seq2Step7") == 0) return 36;
    if (strcmp(paramId, "seq2Step8") == 0) return 37;
    if (strcmp(paramId, "seq2Step9") == 0) return 38;
    if (strcmp(paramId, "seq2Step10") == 0) return 39;
    if (strcmp(paramId, "seq2Step11") == 0) return 40;
    if (strcmp(paramId, "seq2Step12") == 0) return 41;
    if (strcmp(paramId, "seq2Step13") == 0) return 42;
    if (strcmp(paramId, "seq2Step14") == 0) return 43;
    if (strcmp(paramId, "seq2Step15") == 0) return 44;
    if (strcmp(paramId, "seq2Step16") == 0) return 45;
    if (strcmp(paramId, "seq3Dest") == 0) return 46;
    if (strcmp(paramId, "seq3Motion") == 0) return 47;
    if (strcmp(paramId, "seq3Step1") == 0) return 48;
    if (strcmp(paramId, "seq3Step2") == 0) return 49;
    if (strcmp(paramId, "seq3Step3") == 0) return 50;
    if (strcmp(paramId, "seq3Step4") == 0) return 51;
    if (strcmp(paramId, "seq3Step5") == 0) return 52;
    if (strcmp(paramId, "seq3Step6") == 0) return 53;
    if (strcmp(paramId, "seq3Step7") == 0) return 54;
    if (strcmp(paramId, "seq3Step8") == 0) return 55;
    if (strcmp(paramId, "seq3Step9") == 0) return 56;
    if (strcmp(paramId, "seq3Step10") == 0) return 57;
    if (strcmp(paramId, "seq3Step11") == 0) return 58;
    if (strcmp(paramId, "seq3Step12") == 0) return 59;
    if (strcmp(paramId, "seq3Step13") == 0) return 60;
    if (strcmp(paramId, "seq3Step14") == 0) return 61;
    if (strcmp(paramId, "seq3Step15") == 0) return 62;
    if (strcmp(paramId, "seq3Step16") == 0) return 63;
    if (strcmp(paramId, "t2FilterVelo") == 0) return 64;
    if (strcmp(paramId, "t2AmpVelo") == 0) return 65;
    if (strcmp(paramId, "t2SeqLastStep") == 0) return 66;
    if (strcmp(paramId, "t2SeqRunMode") == 0) return 67;
    if (strcmp(paramId, "t2SeqKeySync") == 0) return 68;
    if (strcmp(paramId, "t2Seq1Dest") == 0) return 69;
    if (strcmp(paramId, "t2Seq1Motion") == 0) return 70;
    if (strcmp(paramId, "t2Seq1Step1") == 0) return 71;
    if (strcmp(paramId, "t2Seq1Step2") == 0) return 72;
    if (strcmp(paramId, "t2Seq1Step3") == 0) return 73;
    if (strcmp(paramId, "t2Seq1Step4") == 0) return 74;
    if (strcmp(paramId, "t2Seq1Step5") == 0) return 75;
    if (strcmp(paramId, "t2Seq1Step6") == 0) return 76;
    if (strcmp(paramId, "t2Seq1Step7") == 0) return 77;
    if (strcmp(paramId, "t2Seq1Step8") == 0) return 78;
    if (strcmp(paramId, "t2Seq1Step9") == 0) return 79;
    if (strcmp(paramId, "t2Seq1Step10") == 0) return 80;
    if (strcmp(paramId, "t2Seq1Step11") == 0) return 81;
    if (strcmp(paramId, "t2Seq1Step12") == 0) return 82;
    if (strcmp(paramId, "t2Seq1Step13") == 0) return 83;
    if (strcmp(paramId, "t2Seq1Step14") == 0) return 84;
    if (strcmp(paramId, "t2Seq1Step15") == 0) return 85;
    if (strcmp(paramId, "t2Seq1Step16") == 0) return 86;
    if (strcmp(paramId, "t2Seq2Dest") == 0) return 87;
    if (strcmp(paramId, "t2Seq2Motion") == 0) return 88;
    if (strcmp(paramId, "t2Seq2Step1") == 0) return 89;
    if (strcmp(paramId, "t2Seq2Step2") == 0) return 90;
    if (strcmp(paramId, "t2Seq2Step3") == 0) return 91;
    if (strcmp(paramId, "t2Seq2Step4") == 0) return 92;
    if (strcmp(paramId, "t2Seq2Step5") == 0) return 93;
    if (strcmp(paramId, "t2Seq2Step6") == 0) return 94;
    if (strcmp(paramId, "t2Seq2Step7") == 0) return 95;
    if (strcmp(paramId, "t2Seq2Step8") == 0) return 96;
    if (strcmp(paramId, "t2Seq2Step9") == 0) return 97;
    if (strcmp(paramId, "t2Seq2Step10") == 0) return 98;
    if (strcmp(paramId, "t2Seq2Step11") == 0) return 99;
    if (strcmp(paramId, "t2Seq2Step12") == 0) return 100;
    if (strcmp(paramId, "t2Seq2Step13") == 0) return 101;
    if (strcmp(paramId, "t2Seq2Step14") == 0) return 102;
    if (strcmp(paramId, "t2Seq2Step15") == 0) return 103;
    if (strcmp(paramId, "t2Seq2Step16") == 0) return 104;
    if (strcmp(paramId, "t2Seq3Dest") == 0) return 105;
    if (strcmp(paramId, "t2Seq3Motion") == 0) return 106;
    if (strcmp(paramId, "t2Seq3Step1") == 0) return 107;
    if (strcmp(paramId, "t2Seq3Step2") == 0) return 108;
    if (strcmp(paramId, "t2Seq3Step3") == 0) return 109;
    if (strcmp(paramId, "t2Seq3Step4") == 0) return 110;
    if (strcmp(paramId, "t2Seq3Step5") == 0) return 111;
    if (strcmp(paramId, "t2Seq3Step6") == 0) return 112;
    if (strcmp(paramId, "t2Seq3Step7") == 0) return 113;
    if (strcmp(paramId, "t2Seq3Step8") == 0) return 114;
    if (strcmp(paramId, "t2Seq3Step9") == 0) return 115;
    if (strcmp(paramId, "t2Seq3Step10") == 0) return 116;
    if (strcmp(paramId, "t2Seq3Step11") == 0) return 117;
    if (strcmp(paramId, "t2Seq3Step12") == 0) return 118;
    if (strcmp(paramId, "t2Seq3Step13") == 0) return 119;
    if (strcmp(paramId, "t2Seq3Step14") == 0) return 120;
    if (strcmp(paramId, "t2Seq3Step15") == 0) return 121;
    if (strcmp(paramId, "t2Seq3Step16") == 0) return 122;
    return -1;
}

// CC lookup
inline int getCC(const char* paramId)
{
    if (strcmp(paramId, "portamentoTime") == 0) return 5;
    if (strcmp(paramId, "portamentoOn") == 0) return 65;
    if (strcmp(paramId, "osc1Wave") == 0) return 77;
    if (strcmp(paramId, "osc1Ctrl1") == 0) return 14;
    if (strcmp(paramId, "osc1Ctrl2") == 0) return 15;
    if (strcmp(paramId, "osc2Wave") == 0) return 78;
    if (strcmp(paramId, "osc2ModType") == 0) return 82;
    if (strcmp(paramId, "osc2Semitone") == 0) return 18;
    if (strcmp(paramId, "osc2Tune") == 0) return 19;
    if (strcmp(paramId, "mixOsc1Level") == 0) return 20;
    if (strcmp(paramId, "mixOsc2Level") == 0) return 21;
    if (strcmp(paramId, "mixNoiseLevel") == 0) return 22;
    if (strcmp(paramId, "filterType") == 0) return 83;
    if (strcmp(paramId, "filterCutoff") == 0) return 74;
    if (strcmp(paramId, "filterResonance") == 0) return 71;
    if (strcmp(paramId, "filterEg1Int") == 0) return 79;
    if (strcmp(paramId, "filterKeyTrack") == 0) return 85;
    if (strcmp(paramId, "ampLevel") == 0) return 7;
    if (strcmp(paramId, "ampPan") == 0) return 10;
    if (strcmp(paramId, "ampDistortion") == 0) return 92;
    if (strcmp(paramId, "eg1Attack") == 0) return 23;
    if (strcmp(paramId, "eg1Decay") == 0) return 24;
    if (strcmp(paramId, "eg1Sustain") == 0) return 25;
    if (strcmp(paramId, "eg1Release") == 0) return 26;
    if (strcmp(paramId, "eg2Attack") == 0) return 73;
    if (strcmp(paramId, "eg2Decay") == 0) return 75;
    if (strcmp(paramId, "eg2Sustain") == 0) return 70;
    if (strcmp(paramId, "eg2Release") == 0) return 72;
    if (strcmp(paramId, "lfo1Wave") == 0) return 87;
    if (strcmp(paramId, "lfo1Freq") == 0) return 27;
    if (strcmp(paramId, "lfo2Wave") == 0) return 88;
    if (strcmp(paramId, "lfo2Freq") == 0) return 76;
    if (strcmp(paramId, "modFxSpeed") == 0) return 12;
    if (strcmp(paramId, "modFxDepth") == 0) return 93;
    if (strcmp(paramId, "delayTime") == 0) return 13;
    if (strcmp(paramId, "delayDepth") == 0) return 94;
    if (strcmp(paramId, "assignablePedal") == 0) return 4;
    if (strcmp(paramId, "assignableSwitch") == 0) return 64;
    if (strcmp(paramId, "patch1Intensity") == 0) return 28;
    if (strcmp(paramId, "patch2Intensity") == 0) return 29;
    if (strcmp(paramId, "patch3Intensity") == 0) return 30;
    if (strcmp(paramId, "patch4Intensity") == 0) return 31;
    if (strcmp(paramId, "modSeqOn") == 0) return 89;
    return -1;
}

// Parameter metadata
struct ParamInfo
{
    const char* id;
    const char* name;
    const char* group;
    int16_t cc; // -1 if none
    float minValue;
    float maxValue;
    float defaultValue;
    uint8_t type;        // 0=continuous, 1=integer, 2=choice, 3=boolean
    uint8_t choiceCount; // for choice type
    bool sysex;
};

inline const ParamInfo* getParamInfo(const char* paramId)
{
    if (strcmp(paramId, "masterVolume") == 0)
    {
        static constexpr ParamInfo info = {
            "masterVolume", "Master Volume", "Master",
            -1,
            0, 1, 0.8,
            0, 0, false};
        return &info;
    }
    if (strcmp(paramId, "synthMode") == 0)
    {
        static constexpr ParamInfo info = {
            "synthMode", "Synth Profile Mode", "Global",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "voiceMode") == 0)
    {
        static constexpr ParamInfo info = {
            "voiceMode", "Voice Assign", "Voice",
            -1,
            0, 2, 1,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "triggerMode") == 0)
    {
        static constexpr ParamInfo info = {
            "triggerMode", "Trigger Mode", "Voice",
            -1,
            0, 1, 1,
            2, 2, false};
        return &info;
    }
    if (strcmp(paramId, "keyPriority") == 0)
    {
        static constexpr ParamInfo info = {
            "keyPriority", "Key Priority", "Voice",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "unisonDetune") == 0)
    {
        static constexpr ParamInfo info = {
            "unisonDetune", "Unison Detune", "Voice",
            -1,
            0, 99, 10,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "unisonSpread") == 0)
    {
        static constexpr ParamInfo info = {
            "unisonSpread", "Unison Spread", "Voice",
            -1,
            0, 1, 0.5,
            0, 0, false};
        return &info;
    }
    if (strcmp(paramId, "portamentoTime") == 0)
    {
        static constexpr ParamInfo info = {
            "portamentoTime", "Portamento Time", "Pitch",
            5,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "portamentoOn") == 0)
    {
        static constexpr ParamInfo info = {
            "portamentoOn", "Portamento On/Off", "Pitch",
            65,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "osc1Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "osc1Wave", "OSC1 Waveform", "OSC1",
            77,
            0, 7, 0,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "osc1DwgsWave") == 0)
    {
        static constexpr ParamInfo info = {
            "osc1DwgsWave", "OSC1 DWGS Wave", "OSC1",
            -1,
            0, 511, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "osc1Ctrl1") == 0)
    {
        static constexpr ParamInfo info = {
            "osc1Ctrl1", "OSC1 Control 1", "OSC1",
            14,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "osc1Ctrl2") == 0)
    {
        static constexpr ParamInfo info = {
            "osc1Ctrl2", "OSC1 Control 2", "OSC1",
            15,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "osc2Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "osc2Wave", "OSC2 Waveform", "OSC2",
            78,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "osc2ModType") == 0)
    {
        static constexpr ParamInfo info = {
            "osc2ModType", "OSC2 Modulation Type", "OSC2",
            82,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "osc2Semitone") == 0)
    {
        static constexpr ParamInfo info = {
            "osc2Semitone", "OSC2 Semitone", "OSC2",
            18,
            -24, 24, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "osc2Tune") == 0)
    {
        static constexpr ParamInfo info = {
            "osc2Tune", "OSC2 Fine Tune", "OSC2",
            19,
            -50, 50, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "mixOsc1Level") == 0)
    {
        static constexpr ParamInfo info = {
            "mixOsc1Level", "Mixer OSC1 Level", "Mixer",
            20,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "mixOsc2Level") == 0)
    {
        static constexpr ParamInfo info = {
            "mixOsc2Level", "Mixer OSC2 Level", "Mixer",
            21,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "mixNoiseLevel") == 0)
    {
        static constexpr ParamInfo info = {
            "mixNoiseLevel", "Mixer Noise Level", "Mixer",
            22,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "filterType") == 0)
    {
        static constexpr ParamInfo info = {
            "filterType", "Filter Type", "Filter",
            83,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "filterCutoff") == 0)
    {
        static constexpr ParamInfo info = {
            "filterCutoff", "Filter Cutoff", "Filter",
            74,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "filterResonance") == 0)
    {
        static constexpr ParamInfo info = {
            "filterResonance", "Filter Resonance", "Filter",
            71,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "filterEg1Int") == 0)
    {
        static constexpr ParamInfo info = {
            "filterEg1Int", "Filter EG1 Intensity", "Filter",
            79,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "filterKeyTrack") == 0)
    {
        static constexpr ParamInfo info = {
            "filterKeyTrack", "Filter Keyboard Track", "Filter",
            85,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "ampLevel") == 0)
    {
        static constexpr ParamInfo info = {
            "ampLevel", "Amp Level", "Amp",
            7,
            0, 127, 100,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "ampPan") == 0)
    {
        static constexpr ParamInfo info = {
            "ampPan", "Amp Pan", "Amp",
            10,
            -64, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "ampDistortion") == 0)
    {
        static constexpr ParamInfo info = {
            "ampDistortion", "Amp Distortion", "Amp",
            92,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "ampKeyTrack") == 0)
    {
        static constexpr ParamInfo info = {
            "ampKeyTrack", "Amp Keyboard Track", "Amp",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg1Attack") == 0)
    {
        static constexpr ParamInfo info = {
            "eg1Attack", "EG1 Attack", "EG1",
            23,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg1Decay") == 0)
    {
        static constexpr ParamInfo info = {
            "eg1Decay", "EG1 Decay", "EG1",
            24,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg1Sustain") == 0)
    {
        static constexpr ParamInfo info = {
            "eg1Sustain", "EG1 Sustain", "EG1",
            25,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg1Release") == 0)
    {
        static constexpr ParamInfo info = {
            "eg1Release", "EG1 Release", "EG1",
            26,
            0, 127, 40,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg1Reset") == 0)
    {
        static constexpr ParamInfo info = {
            "eg1Reset", "EG1 Reset on Retrigger", "EG1",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg2Attack") == 0)
    {
        static constexpr ParamInfo info = {
            "eg2Attack", "EG2 Attack", "EG2",
            73,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg2Decay") == 0)
    {
        static constexpr ParamInfo info = {
            "eg2Decay", "EG2 Decay", "EG2",
            75,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg2Sustain") == 0)
    {
        static constexpr ParamInfo info = {
            "eg2Sustain", "EG2 Sustain", "EG2",
            70,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg2Release") == 0)
    {
        static constexpr ParamInfo info = {
            "eg2Release", "EG2 Release", "EG2",
            72,
            0, 127, 20,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eg2Reset") == 0)
    {
        static constexpr ParamInfo info = {
            "eg2Reset", "EG2 Reset on Retrigger", "EG2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "lfo1Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo1Wave", "LFO1 Waveform", "LFO1",
            87,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "lfo1Freq") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo1Freq", "LFO1 Frequency", "LFO1",
            27,
            0, 127, 30,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "lfo1KeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo1KeySync", "LFO1 Key Sync", "LFO1",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "lfo1TempoSync") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo1TempoSync", "LFO1 Tempo Sync", "LFO1",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "lfo1SyncNote") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo1SyncNote", "LFO1 Sync Note", "LFO1",
            -1,
            0, 14, 4,
            2, 15, false};
        return &info;
    }
    if (strcmp(paramId, "lfo2Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo2Wave", "LFO2 Waveform", "LFO2",
            88,
            0, 3, 2,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "lfo2Freq") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo2Freq", "LFO2 Frequency", "LFO2",
            76,
            0, 127, 50,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "lfo2KeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo2KeySync", "LFO2 Key Sync", "LFO2",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "lfo2TempoSync") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo2TempoSync", "LFO2 Tempo Sync", "LFO2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "lfo2SyncNote") == 0)
    {
        static constexpr ParamInfo info = {
            "lfo2SyncNote", "LFO2 Sync Note", "LFO2",
            -1,
            0, 14, 4,
            2, 15, false};
        return &info;
    }
    if (strcmp(paramId, "eqLowFreq") == 0)
    {
        static constexpr ParamInfo info = {
            "eqLowFreq", "EQ Low Frequency", "EQ",
            -1,
            0, 3, 1,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "eqLowGain") == 0)
    {
        static constexpr ParamInfo info = {
            "eqLowGain", "EQ Low Gain", "EQ",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "eqHighFreq") == 0)
    {
        static constexpr ParamInfo info = {
            "eqHighFreq", "EQ High Frequency", "EQ",
            -1,
            0, 3, 2,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "eqHighGain") == 0)
    {
        static constexpr ParamInfo info = {
            "eqHighGain", "EQ High Gain", "EQ",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modFxOn") == 0)
    {
        static constexpr ParamInfo info = {
            "modFxOn", "Mod FX On/Off", "ModFX",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modFxType") == 0)
    {
        static constexpr ParamInfo info = {
            "modFxType", "Mod FX Type", "ModFX",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "modFxSpeed") == 0)
    {
        static constexpr ParamInfo info = {
            "modFxSpeed", "Mod FX Speed", "ModFX",
            12,
            0, 127, 40,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modFxDepth") == 0)
    {
        static constexpr ParamInfo info = {
            "modFxDepth", "Mod FX Depth", "ModFX",
            93,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modFxFeedback") == 0)
    {
        static constexpr ParamInfo info = {
            "modFxFeedback", "Mod FX Feedback", "ModFX",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "delayOn") == 0)
    {
        static constexpr ParamInfo info = {
            "delayOn", "Delay FX On/Off", "DelayFX",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "delayType") == 0)
    {
        static constexpr ParamInfo info = {
            "delayType", "Delay FX Type", "DelayFX",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "delayTime") == 0)
    {
        static constexpr ParamInfo info = {
            "delayTime", "Delay Time", "DelayFX",
            13,
            0, 127, 40,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "delayDepth") == 0)
    {
        static constexpr ParamInfo info = {
            "delayDepth", "Delay Depth", "DelayFX",
            94,
            0, 127, 50,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "delayFeedback") == 0)
    {
        static constexpr ParamInfo info = {
            "delayFeedback", "Delay Feedback", "DelayFX",
            -1,
            0, 127, 40,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "delayTempoSync") == 0)
    {
        static constexpr ParamInfo info = {
            "delayTempoSync", "Delay Tempo Sync", "DelayFX",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "delaySyncNote") == 0)
    {
        static constexpr ParamInfo info = {
            "delaySyncNote", "Delay Sync Note", "DelayFX",
            -1,
            0, 14, 8,
            2, 15, false};
        return &info;
    }
    if (strcmp(paramId, "arpOn") == 0)
    {
        static constexpr ParamInfo info = {
            "arpOn", "Arpeggiator On/Off", "Arp",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpType") == 0)
    {
        static constexpr ParamInfo info = {
            "arpType", "Arpeggiator Type", "Arp",
            -1,
            0, 5, 0,
            2, 6, false};
        return &info;
    }
    if (strcmp(paramId, "arpRange") == 0)
    {
        static constexpr ParamInfo info = {
            "arpRange", "Arpeggiator Range", "Arp",
            -1,
            1, 4, 1,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpGate") == 0)
    {
        static constexpr ParamInfo info = {
            "arpGate", "Arpeggiator Gate", "Arp",
            -1,
            0, 127, 100,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpLatch") == 0)
    {
        static constexpr ParamInfo info = {
            "arpLatch", "Arpeggiator Latch", "Arp",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpResolution") == 0)
    {
        static constexpr ParamInfo info = {
            "arpResolution", "Arp Resolution", "Arp",
            -1,
            0, 15, 3,
            2, 16, false};
        return &info;
    }
    if (strcmp(paramId, "arpSwing") == 0)
    {
        static constexpr ParamInfo info = {
            "arpSwing", "Arpeggiator Swing", "Arp",
            -1,
            -100, 100, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpKeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "arpKeySync", "Arp Key Sync", "Arp",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpTarget") == 0)
    {
        static constexpr ParamInfo info = {
            "arpTarget", "Arp Target Timbre", "Arp",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "arpLastStep") == 0)
    {
        static constexpr ParamInfo info = {
            "arpLastStep", "Arp Last Step", "Arp",
            -1,
            1, 8, 8,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep1") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep1", "Arp Step 1", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep2") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep2", "Arp Step 2", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep3") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep3", "Arp Step 3", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep4") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep4", "Arp Step 4", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep5") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep5", "Arp Step 5", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep6") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep6", "Arp Step 6", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep7") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep7", "Arp Step 7", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "arpStep8") == 0)
    {
        static constexpr ParamInfo info = {
            "arpStep8", "Arp Step 8", "Arp",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modSeqResolution") == 0)
    {
        static constexpr ParamInfo info = {
            "modSeqResolution", "Mod Seq Resolution", "Mod Seq",
            -1,
            0, 15, 3,
            2, 16, false};
        return &info;
    }
    if (strcmp(paramId, "assignablePedal") == 0)
    {
        static constexpr ParamInfo info = {
            "assignablePedal", "Assignable Pedal", "Global",
            4,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "assignableSwitch") == 0)
    {
        static constexpr ParamInfo info = {
            "assignableSwitch", "Assignable Switch", "Global",
            64,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "patch1Source") == 0)
    {
        static constexpr ParamInfo info = {
            "patch1Source", "Patch 1 Source", "VirtualPatch",
            -1,
            0, 7, 0,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch1Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "patch1Destination", "Patch 1 Destination", "VirtualPatch",
            -1,
            0, 7, 4,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch1Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "patch1Intensity", "Patch 1 Intensity", "VirtualPatch",
            28,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "patch2Source") == 0)
    {
        static constexpr ParamInfo info = {
            "patch2Source", "Patch 2 Source", "VirtualPatch",
            -1,
            0, 7, 1,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch2Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "patch2Destination", "Patch 2 Destination", "VirtualPatch",
            -1,
            0, 7, 4,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch2Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "patch2Intensity", "Patch 2 Intensity", "VirtualPatch",
            29,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "patch3Source") == 0)
    {
        static constexpr ParamInfo info = {
            "patch3Source", "Patch 3 Source", "VirtualPatch",
            -1,
            0, 7, 2,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch3Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "patch3Destination", "Patch 3 Destination", "VirtualPatch",
            -1,
            0, 7, 0,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch3Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "patch3Intensity", "Patch 3 Intensity", "VirtualPatch",
            30,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "patch4Source") == 0)
    {
        static constexpr ParamInfo info = {
            "patch4Source", "Patch 4 Source", "VirtualPatch",
            -1,
            0, 7, 3,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch4Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "patch4Destination", "Patch 4 Destination", "VirtualPatch",
            -1,
            0, 7, 7,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "patch4Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "patch4Intensity", "Patch 4 Intensity", "VirtualPatch",
            31,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modSeqOn") == 0)
    {
        static constexpr ParamInfo info = {
            "modSeqOn", "Mod Sequencer On/Off", "Mod Seq",
            89,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "modSeqType") == 0)
    {
        static constexpr ParamInfo info = {
            "modSeqType", "Mod Seq Direction", "Mod Seq",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "synthVocoderMode") == 0)
    {
        static constexpr ParamInfo info = {
            "synthVocoderMode", "Vocoder Mode", "Vocoder",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderCarrierSrc") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderCarrierSrc", "Vocoder Carrier Source", "Vocoder",
            -1,
            0, 1, 0,
            2, 2, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderFormantShift") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderFormantShift", "Vocoder Formant Shift", "Vocoder",
            -1,
            0, 4, 2,
            2, 5, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderHpfLevel") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderHpfLevel", "Vocoder HPF Level", "Vocoder",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderGateSense") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderGateSense", "Vocoder Gate Sense", "Vocoder",
            -1,
            0, 127, 50,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderDirectLevel") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderDirectLevel", "Vocoder Direct Level", "Vocoder",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel1") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel1", "Vocoder Band 1", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel2") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel2", "Vocoder Band 2", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel3") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel3", "Vocoder Band 3", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel4") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel4", "Vocoder Band 4", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel5") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel5", "Vocoder Band 5", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel6") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel6", "Vocoder Band 6", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel7") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel7", "Vocoder Band 7", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel8") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel8", "Vocoder Band 8", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel9") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel9", "Vocoder Band 9", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel10") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel10", "Vocoder Band 10", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel11") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel11", "Vocoder Band 11", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel12") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel12", "Vocoder Band 12", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel13") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel13", "Vocoder Band 13", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel14") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel14", "Vocoder Band 14", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel15") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel15", "Vocoder Band 15", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandLevel16") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandLevel16", "Vocoder Band 16", "Vocoder",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "timbreMode") == 0)
    {
        static constexpr ParamInfo info = {
            "timbreMode", "Timbre Mode", "Global",
            -1,
            0, 2, 0,
            2, 3, true};
        return &info;
    }
    if (strcmp(paramId, "timbreVoices") == 0)
    {
        static constexpr ParamInfo info = {
            "timbreVoices", "Timbre Voice Allocation", "Global",
            -1,
            0, 2, 0,
            2, 3, true};
        return &info;
    }
    if (strcmp(paramId, "splitPoint") == 0)
    {
        static constexpr ParamInfo info = {
            "splitPoint", "Split Point", "Global",
            -1,
            0, 127, 60,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "scaleKey") == 0)
    {
        static constexpr ParamInfo info = {
            "scaleKey", "Scale Key", "Global",
            -1,
            0, 11, 0,
            2, 12, true};
        return &info;
    }
    if (strcmp(paramId, "scaleType") == 0)
    {
        static constexpr ParamInfo info = {
            "scaleType", "Scale Type", "Global",
            -1,
            0, 9, 0,
            2, 10, true};
        return &info;
    }
    if (strcmp(paramId, "filterVelo") == 0)
    {
        static constexpr ParamInfo info = {
            "filterVelo", "Filter Velocity Sense", "Filter",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "ampVelo") == 0)
    {
        static constexpr ParamInfo info = {
            "ampVelo", "Amp Velocity Sense", "Amp",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seqLastStep") == 0)
    {
        static constexpr ParamInfo info = {
            "seqLastStep", "Seq Last Step", "Mod Seq",
            -1,
            1, 16, 16,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seqRunMode") == 0)
    {
        static constexpr ParamInfo info = {
            "seqRunMode", "Seq Run Mode", "Mod Seq",
            -1,
            0, 1, 1,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "seqKeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "seqKeySync", "Seq Key Sync", "Mod Seq",
            -1,
            0, 2, 0,
            2, 3, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Dest") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Dest", "Seq A Destination", "Mod Seq",
            -1,
            0, 30, 0,
            2, 31, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Motion") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Motion", "Seq A Motion", "Mod Seq",
            -1,
            0, 1, 0,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step1") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step1", "Seq A Step 1", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step2") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step2", "Seq A Step 2", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step3") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step3", "Seq A Step 3", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step4") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step4", "Seq A Step 4", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step5") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step5", "Seq A Step 5", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step6") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step6", "Seq A Step 6", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step7") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step7", "Seq A Step 7", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step8") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step8", "Seq A Step 8", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step9") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step9", "Seq A Step 9", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step10") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step10", "Seq A Step 10", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step11") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step11", "Seq A Step 11", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step12") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step12", "Seq A Step 12", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step13") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step13", "Seq A Step 13", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step14") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step14", "Seq A Step 14", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step15") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step15", "Seq A Step 15", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq1Step16") == 0)
    {
        static constexpr ParamInfo info = {
            "seq1Step16", "Seq A Step 16", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Dest") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Dest", "Seq B Destination", "Mod Seq",
            -1,
            0, 30, 0,
            2, 31, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Motion") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Motion", "Seq B Motion", "Mod Seq",
            -1,
            0, 1, 0,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step1") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step1", "Seq B Step 1", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step2") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step2", "Seq B Step 2", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step3") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step3", "Seq B Step 3", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step4") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step4", "Seq B Step 4", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step5") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step5", "Seq B Step 5", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step6") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step6", "Seq B Step 6", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step7") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step7", "Seq B Step 7", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step8") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step8", "Seq B Step 8", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step9") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step9", "Seq B Step 9", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step10") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step10", "Seq B Step 10", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step11") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step11", "Seq B Step 11", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step12") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step12", "Seq B Step 12", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step13") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step13", "Seq B Step 13", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step14") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step14", "Seq B Step 14", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step15") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step15", "Seq B Step 15", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq2Step16") == 0)
    {
        static constexpr ParamInfo info = {
            "seq2Step16", "Seq B Step 16", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Dest") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Dest", "Seq C Destination", "Mod Seq",
            -1,
            0, 30, 0,
            2, 31, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Motion") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Motion", "Seq C Motion", "Mod Seq",
            -1,
            0, 1, 0,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step1") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step1", "Seq C Step 1", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step2") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step2", "Seq C Step 2", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step3") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step3", "Seq C Step 3", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step4") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step4", "Seq C Step 4", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step5") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step5", "Seq C Step 5", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step6") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step6", "Seq C Step 6", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step7") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step7", "Seq C Step 7", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step8") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step8", "Seq C Step 8", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step9") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step9", "Seq C Step 9", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step10") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step10", "Seq C Step 10", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step11") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step11", "Seq C Step 11", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step12") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step12", "Seq C Step 12", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step13") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step13", "Seq C Step 13", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step14") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step14", "Seq C Step 14", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step15") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step15", "Seq C Step 15", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "seq3Step16") == 0)
    {
        static constexpr ParamInfo info = {
            "seq3Step16", "Seq C Step 16", "Mod Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2VoiceMode") == 0)
    {
        static constexpr ParamInfo info = {
            "t2VoiceMode", "T2 Voice Assign", "Timbre 2",
            -1,
            0, 2, 1,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "t2TriggerMode") == 0)
    {
        static constexpr ParamInfo info = {
            "t2TriggerMode", "Timbre 2 Trigger Mode", "Timbre 2",
            -1,
            0, 1, 1,
            2, 2, false};
        return &info;
    }
    if (strcmp(paramId, "t2KeyPriority") == 0)
    {
        static constexpr ParamInfo info = {
            "t2KeyPriority", "Timbre 2 Key Priority", "Timbre 2",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "t2UnisonDetune") == 0)
    {
        static constexpr ParamInfo info = {
            "t2UnisonDetune", "T2 Unison Detune", "Timbre 2",
            -1,
            0, 99, 10,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2PortamentoTime") == 0)
    {
        static constexpr ParamInfo info = {
            "t2PortamentoTime", "T2 Portamento Time", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc1Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc1Wave", "T2 OSC1 Waveform", "Timbre 2",
            -1,
            0, 7, 0,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc1DwgsWave") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc1DwgsWave", "T2 OSC1 DWGS Wave", "Timbre 2",
            -1,
            0, 511, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc1Ctrl1") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc1Ctrl1", "T2 OSC1 Control 1", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc1Ctrl2") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc1Ctrl2", "T2 OSC1 Control 2", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc2Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc2Wave", "T2 OSC2 Waveform", "Timbre 2",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc2ModType") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc2ModType", "T2 OSC2 Modulation Type", "Timbre 2",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc2Semitone") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc2Semitone", "T2 OSC2 Semitone", "Timbre 2",
            -1,
            -24, 24, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Osc2Tune") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Osc2Tune", "T2 OSC2 Fine Tune", "Timbre 2",
            -1,
            -50, 50, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2MixOsc1Level") == 0)
    {
        static constexpr ParamInfo info = {
            "t2MixOsc1Level", "T2 Mixer OSC1 Level", "Timbre 2",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2MixOsc2Level") == 0)
    {
        static constexpr ParamInfo info = {
            "t2MixOsc2Level", "T2 Mixer OSC2 Level", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2MixNoiseLevel") == 0)
    {
        static constexpr ParamInfo info = {
            "t2MixNoiseLevel", "T2 Mixer Noise Level", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2FilterType") == 0)
    {
        static constexpr ParamInfo info = {
            "t2FilterType", "T2 Filter Type", "Timbre 2",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "t2FilterCutoff") == 0)
    {
        static constexpr ParamInfo info = {
            "t2FilterCutoff", "T2 Filter Cutoff", "Timbre 2",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2FilterResonance") == 0)
    {
        static constexpr ParamInfo info = {
            "t2FilterResonance", "T2 Filter Resonance", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2FilterEg1Int") == 0)
    {
        static constexpr ParamInfo info = {
            "t2FilterEg1Int", "T2 Filter EG1 Intensity", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2FilterKeyTrack") == 0)
    {
        static constexpr ParamInfo info = {
            "t2FilterKeyTrack", "T2 Filter Keyboard Track", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2FilterVelo") == 0)
    {
        static constexpr ParamInfo info = {
            "t2FilterVelo", "T2 Filter Velocity Sense", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2AmpLevel") == 0)
    {
        static constexpr ParamInfo info = {
            "t2AmpLevel", "T2 Amp Level", "Timbre 2",
            -1,
            0, 127, 100,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2AmpPan") == 0)
    {
        static constexpr ParamInfo info = {
            "t2AmpPan", "T2 Amp Pan", "Timbre 2",
            -1,
            -64, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2AmpDistortion") == 0)
    {
        static constexpr ParamInfo info = {
            "t2AmpDistortion", "T2 Amp Distortion", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2AmpKeyTrack") == 0)
    {
        static constexpr ParamInfo info = {
            "t2AmpKeyTrack", "T2 Amp Keyboard Track", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2AmpVelo") == 0)
    {
        static constexpr ParamInfo info = {
            "t2AmpVelo", "T2 Amp Velocity Sense", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Eg1Attack") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg1Attack", "T2 EG1 Attack", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg1Decay") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg1Decay", "T2 EG1 Decay", "Timbre 2",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg1Sustain") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg1Sustain", "T2 EG1 Sustain", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg1Release") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg1Release", "T2 EG1 Release", "Timbre 2",
            -1,
            0, 127, 40,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg1Reset") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg1Reset", "Timbre 2 EG1 Reset", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg2Attack") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg2Attack", "T2 EG2 Attack", "Timbre 2",
            -1,
            0, 127, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg2Decay") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg2Decay", "T2 EG2 Decay", "Timbre 2",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg2Sustain") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg2Sustain", "T2 EG2 Sustain", "Timbre 2",
            -1,
            0, 127, 127,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg2Release") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg2Release", "T2 EG2 Release", "Timbre 2",
            -1,
            0, 127, 20,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Eg2Reset") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Eg2Reset", "Timbre 2 EG2 Reset", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo1Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo1Wave", "T2 LFO1 Waveform", "Timbre 2",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo1Freq") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo1Freq", "T2 LFO1 Frequency", "Timbre 2",
            -1,
            0, 127, 30,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo1KeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo1KeySync", "T2 LFO1 Key Sync", "Timbre 2",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo1TempoSync") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo1TempoSync", "T2 LFO1 Tempo Sync", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo1SyncNote") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo1SyncNote", "T2 LFO1 Sync Note", "Timbre 2",
            -1,
            0, 14, 4,
            2, 15, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo2Wave") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo2Wave", "T2 LFO2 Waveform", "Timbre 2",
            -1,
            0, 3, 2,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo2Freq") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo2Freq", "T2 LFO2 Frequency", "Timbre 2",
            -1,
            0, 127, 50,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo2KeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo2KeySync", "T2 LFO2 Key Sync", "Timbre 2",
            -1,
            0, 2, 0,
            2, 3, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo2TempoSync") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo2TempoSync", "T2 LFO2 Tempo Sync", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Lfo2SyncNote") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Lfo2SyncNote", "T2 LFO2 Sync Note", "Timbre 2",
            -1,
            0, 14, 4,
            2, 15, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch1Source") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch1Source", "T2 Patch 1 Source", "Timbre 2",
            -1,
            0, 7, 0,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch1Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch1Destination", "T2 Patch 1 Destination", "Timbre 2",
            -1,
            0, 7, 4,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch1Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch1Intensity", "T2 Patch 1 Intensity", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch2Source") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch2Source", "T2 Patch 2 Source", "Timbre 2",
            -1,
            0, 7, 1,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch2Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch2Destination", "T2 Patch 2 Destination", "Timbre 2",
            -1,
            0, 7, 4,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch2Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch2Intensity", "T2 Patch 2 Intensity", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch3Source") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch3Source", "T2 Patch 3 Source", "Timbre 2",
            -1,
            0, 7, 2,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch3Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch3Destination", "T2 Patch 3 Destination", "Timbre 2",
            -1,
            0, 7, 0,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch3Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch3Intensity", "T2 Patch 3 Intensity", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch4Source") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch4Source", "T2 Patch 4 Source", "Timbre 2",
            -1,
            0, 7, 3,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch4Destination") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch4Destination", "T2 Patch 4 Destination", "Timbre 2",
            -1,
            0, 7, 7,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "t2Patch4Intensity") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Patch4Intensity", "T2 Patch 4 Intensity", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2ModSeqOn") == 0)
    {
        static constexpr ParamInfo info = {
            "t2ModSeqOn", "T2 Mod Sequencer On/Off", "Timbre 2 Seq",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2ModSeqType") == 0)
    {
        static constexpr ParamInfo info = {
            "t2ModSeqType", "T2 Mod Seq Direction", "Timbre 2 Seq",
            -1,
            0, 3, 0,
            2, 4, false};
        return &info;
    }
    if (strcmp(paramId, "t2ModSeqResolution") == 0)
    {
        static constexpr ParamInfo info = {
            "t2ModSeqResolution", "T2 Mod Seq Resolution", "Timbre 2 Seq",
            -1,
            0, 15, 3,
            2, 16, false};
        return &info;
    }
    if (strcmp(paramId, "t2SeqLastStep") == 0)
    {
        static constexpr ParamInfo info = {
            "t2SeqLastStep", "T2 Seq Last Step", "Timbre 2 Seq",
            -1,
            1, 16, 16,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2SeqRunMode") == 0)
    {
        static constexpr ParamInfo info = {
            "t2SeqRunMode", "T2 Seq Run Mode", "Timbre 2 Seq",
            -1,
            0, 1, 1,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "t2SeqKeySync") == 0)
    {
        static constexpr ParamInfo info = {
            "t2SeqKeySync", "T2 Seq Key Sync", "Timbre 2 Seq",
            -1,
            0, 2, 0,
            2, 3, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Dest") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Dest", "T2 Seq A Destination", "Timbre 2 Seq",
            -1,
            0, 30, 0,
            2, 31, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Motion") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Motion", "T2 Seq A Motion", "Timbre 2 Seq",
            -1,
            0, 1, 0,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step1") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step1", "T2 Seq A Step 1", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step2") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step2", "T2 Seq A Step 2", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step3") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step3", "T2 Seq A Step 3", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step4") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step4", "T2 Seq A Step 4", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step5") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step5", "T2 Seq A Step 5", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step6") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step6", "T2 Seq A Step 6", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step7") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step7", "T2 Seq A Step 7", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step8") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step8", "T2 Seq A Step 8", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step9") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step9", "T2 Seq A Step 9", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step10") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step10", "T2 Seq A Step 10", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step11") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step11", "T2 Seq A Step 11", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step12") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step12", "T2 Seq A Step 12", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step13") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step13", "T2 Seq A Step 13", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step14") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step14", "T2 Seq A Step 14", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step15") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step15", "T2 Seq A Step 15", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq1Step16") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq1Step16", "T2 Seq A Step 16", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Dest") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Dest", "T2 Seq B Destination", "Timbre 2 Seq",
            -1,
            0, 30, 0,
            2, 31, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Motion") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Motion", "T2 Seq B Motion", "Timbre 2 Seq",
            -1,
            0, 1, 0,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step1") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step1", "T2 Seq B Step 1", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step2") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step2", "T2 Seq B Step 2", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step3") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step3", "T2 Seq B Step 3", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step4") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step4", "T2 Seq B Step 4", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step5") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step5", "T2 Seq B Step 5", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step6") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step6", "T2 Seq B Step 6", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step7") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step7", "T2 Seq B Step 7", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step8") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step8", "T2 Seq B Step 8", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step9") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step9", "T2 Seq B Step 9", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step10") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step10", "T2 Seq B Step 10", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step11") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step11", "T2 Seq B Step 11", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step12") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step12", "T2 Seq B Step 12", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step13") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step13", "T2 Seq B Step 13", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step14") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step14", "T2 Seq B Step 14", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step15") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step15", "T2 Seq B Step 15", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq2Step16") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq2Step16", "T2 Seq B Step 16", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Dest") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Dest", "T2 Seq C Destination", "Timbre 2 Seq",
            -1,
            0, 30, 0,
            2, 31, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Motion") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Motion", "T2 Seq C Motion", "Timbre 2 Seq",
            -1,
            0, 1, 0,
            2, 2, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step1") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step1", "T2 Seq C Step 1", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step2") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step2", "T2 Seq C Step 2", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step3") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step3", "T2 Seq C Step 3", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step4") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step4", "T2 Seq C Step 4", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step5") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step5", "T2 Seq C Step 5", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step6") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step6", "T2 Seq C Step 6", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step7") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step7", "T2 Seq C Step 7", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step8") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step8", "T2 Seq C Step 8", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step9") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step9", "T2 Seq C Step 9", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step10") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step10", "T2 Seq C Step 10", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step11") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step11", "T2 Seq C Step 11", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step12") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step12", "T2 Seq C Step 12", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step13") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step13", "T2 Seq C Step 13", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step14") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step14", "T2 Seq C Step 14", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step15") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step15", "T2 Seq C Step 15", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "t2Seq3Step16") == 0)
    {
        static constexpr ParamInfo info = {
            "t2Seq3Step16", "T2 Seq C Step 16", "Timbre 2 Seq",
            -1,
            -63, 63, 0,
            1, 0, true};
        return &info;
    }
    if (strcmp(paramId, "vocoderHpfGate") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderHpfGate", "Vocoder HPF Gate", "Vocoder",
            -1,
            0, 1, 1,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderThreshold") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderThreshold", "Vocoder Threshold", "Vocoder",
            -1,
            0, 127, 12,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderCutoff") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderCutoff", "Vocoder Fc Offset", "Vocoder",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderResonance") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderResonance", "Vocoder Resonance", "Vocoder",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderModSource") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderModSource", "Vocoder Fc Mod Source", "Vocoder",
            -1,
            0, 7, 2,
            2, 8, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderModInt") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderModInt", "Vocoder Fc Mod Intensity", "Vocoder",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderEfSense") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderEfSense", "Vocoder E.F. Sense", "Vocoder",
            -1,
            0, 127, 64,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderHold") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderHold", "Vocoder Formant Hold", "Vocoder",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan1") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan1", "Vocoder Pan 1", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan2") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan2", "Vocoder Pan 2", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan3") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan3", "Vocoder Pan 3", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan4") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan4", "Vocoder Pan 4", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan5") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan5", "Vocoder Pan 5", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan6") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan6", "Vocoder Pan 6", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan7") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan7", "Vocoder Pan 7", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan8") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan8", "Vocoder Pan 8", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan9") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan9", "Vocoder Pan 9", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan10") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan10", "Vocoder Pan 10", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan11") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan11", "Vocoder Pan 11", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan12") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan12", "Vocoder Pan 12", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan13") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan13", "Vocoder Pan 13", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan14") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan14", "Vocoder Pan 14", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan15") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan15", "Vocoder Pan 15", "Vocoder",
            -1,
            -63, 63, -22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vocoderBandPan16") == 0)
    {
        static constexpr ParamInfo info = {
            "vocoderBandPan16", "Vocoder Pan 16", "Vocoder",
            -1,
            -63, 63, 22,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "pitchTranspose") == 0)
    {
        static constexpr ParamInfo info = {
            "pitchTranspose", "Pitch Transpose", "Pitch",
            -1,
            -24, 24, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "pitchTune") == 0)
    {
        static constexpr ParamInfo info = {
            "pitchTune", "Pitch Fine Tune", "Pitch",
            -1,
            -50, 50, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "pitchBendRange") == 0)
    {
        static constexpr ParamInfo info = {
            "pitchBendRange", "Pitch Bend Range", "Pitch",
            -1,
            -12, 12, 2,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "vibratoInt") == 0)
    {
        static constexpr ParamInfo info = {
            "vibratoInt", "Vibrato Intensity", "Pitch",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "ampGate") == 0)
    {
        static constexpr ParamInfo info = {
            "ampGate", "Amp Gate Mode", "Amp",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2PitchTranspose") == 0)
    {
        static constexpr ParamInfo info = {
            "t2PitchTranspose", "T2 Pitch Transpose", "Timbre 2",
            -1,
            -24, 24, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2PitchTune") == 0)
    {
        static constexpr ParamInfo info = {
            "t2PitchTune", "T2 Pitch Fine Tune", "Timbre 2",
            -1,
            -50, 50, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2PitchBendRange") == 0)
    {
        static constexpr ParamInfo info = {
            "t2PitchBendRange", "T2 Pitch Bend Range", "Timbre 2",
            -1,
            -12, 12, 2,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2VibratoInt") == 0)
    {
        static constexpr ParamInfo info = {
            "t2VibratoInt", "T2 Vibrato Intensity", "Timbre 2",
            -1,
            -63, 63, 0,
            1, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2AmpGate") == 0)
    {
        static constexpr ParamInfo info = {
            "t2AmpGate", "T2 Amp Gate Mode", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2PortamentoOn") == 0)
    {
        static constexpr ParamInfo info = {
            "t2PortamentoOn", "T2 Portamento Enable", "Timbre 2",
            -1,
            0, 1, 0,
            3, 0, false};
        return &info;
    }
    if (strcmp(paramId, "t2UnisonSpread") == 0)
    {
        static constexpr ParamInfo info = {
            "t2UnisonSpread", "T2 Unison Stereo Spread", "Timbre 2",
            -1,
            0, 1, 0.5,
            0, 0, false};
        return &info;
    }
    if (strcmp(paramId, "kbdOctave") == 0)
    {
        static constexpr ParamInfo info = {
            "kbdOctave", "KBD Octave", "Keyboard",
            -1,
            -3, 3, 0,
            1, 0, false};
        return &info;
    }
    return nullptr;
}

// Choice labels (for choice-type parameters)
inline const char* getChoiceLabel(const char* paramId, uint32_t index)
{
    if (strcmp(paramId, "synthMode") == 0)
    {
        static constexpr const char* labels[] = {"MS2000", "microKORG", "Advanced"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "voiceMode") == 0)
    {
        static constexpr const char* labels[] = {"Mono", "Poly", "Unison"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "triggerMode") == 0)
    {
        static constexpr const char* labels[] = {"Single", "Multi"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "keyPriority") == 0)
    {
        static constexpr const char* labels[] = {"Last", "Low", "High", "Last"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "osc1Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Triangle", "Sine", "VoxWave", "DWGS", "Noise", "AudioIn"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "osc2Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Triangle"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "osc2ModType") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Ring", "Sync", "Ring+Sync"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "filterType") == 0)
    {
        static constexpr const char* labels[] = {"LPF24", "LPF12", "BPF12", "HPF12"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "lfo1Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Triangle", "SampleHold"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "lfo1KeySync") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Timbre", "Voice"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "lfo1SyncNote") == 0)
    {
        static constexpr const char* labels[] = {"1/1", "3/4", "1/2", "1/2T", "1/4", "1/4T", "1/8", "1/8T", "1/16", "1/16T", "1/32", "1/32T", "1/64", "1/64T", "1/128"};
        return (index < 15) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "lfo2Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Sine", "SampleHold"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "lfo2KeySync") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Timbre", "Voice"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "lfo2SyncNote") == 0)
    {
        static constexpr const char* labels[] = {"1/1", "3/4", "1/2", "1/2T", "1/4", "1/4T", "1/8", "1/8T", "1/16", "1/16T", "1/32", "1/32T", "1/64", "1/64T", "1/128"};
        return (index < 15) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "eqLowFreq") == 0)
    {
        static constexpr const char* labels[] = {"160Hz", "250Hz", "400Hz", "600Hz"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "eqHighFreq") == 0)
    {
        static constexpr const char* labels[] = {"4.0kHz", "6.0kHz", "8.0kHz", "12.0kHz"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "modFxType") == 0)
    {
        static constexpr const char* labels[] = {"ChorusFlanger", "Ensemble", "Phaser"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "delayType") == 0)
    {
        static constexpr const char* labels[] = {"Stereo", "Cross", "LeftRight"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "delaySyncNote") == 0)
    {
        static constexpr const char* labels[] = {"1/32", "1/24", "1/16", "1/12", "3/32", "1/8", "1/6", "3/16", "1/4", "1/3", "3/8", "1/2", "2/3", "3/4", "1/1"};
        return (index < 15) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "arpType") == 0)
    {
        static constexpr const char* labels[] = {"Up", "Down", "Alt1", "Alt2", "Random", "Trigger"};
        return (index < 6) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "arpResolution") == 0)
    {
        static constexpr const char* labels[] = {"1/48", "1/32", "1/24", "1/16", "1/12", "1/8", "1/6", "1/4", "1/3", "1/2", "3/4", "1/1", "3/2", "2/1", "3/1", "4/1"};
        return (index < 16) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "arpTarget") == 0)
    {
        static constexpr const char* labels[] = {"Both", "Timbre 1", "Timbre 2"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "modSeqResolution") == 0)
    {
        static constexpr const char* labels[] = {"1/48", "1/32", "1/24", "1/16", "1/12", "1/8", "1/6", "1/4", "1/3", "1/2", "3/4", "1/1", "3/2", "2/1", "3/1", "4/1"};
        return (index < 16) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch1Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch1Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch2Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch2Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch3Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch3Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch4Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "patch4Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "modSeqType") == 0)
    {
        static constexpr const char* labels[] = {"Forward", "Reverse", "Bounce", "Random"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "vocoderCarrierSrc") == 0)
    {
        static constexpr const char* labels[] = {"Synth", "External"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "vocoderFormantShift") == 0)
    {
        static constexpr const char* labels[] = {"-2", "-1", "0", "+1", "+2"};
        return (index < 5) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "timbreMode") == 0)
    {
        static constexpr const char* labels[] = {"Single", "Split", "Layer"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "timbreVoices") == 0)
    {
        static constexpr const char* labels[] = {"1+3", "2+2", "3+1"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "scaleKey") == 0)
    {
        static constexpr const char* labels[] = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};
        return (index < 12) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "scaleType") == 0)
    {
        static constexpr const char* labels[] = {"Equal Temp", "Scale 1", "Scale 2", "Scale 3", "Scale 4", "Scale 5", "Scale 6", "Scale 7", "Scale 8", "User Scale"};
        return (index < 10) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seqRunMode") == 0)
    {
        static constexpr const char* labels[] = {"1Shot", "Loop"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seqKeySync") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Timbre", "Voice"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seq1Dest") == 0)
    {
        static constexpr const char* labels[] = {"None", "Pitch", "StepLength", "Portamento", "OSC1 Ctrl1", "OSC1 Ctrl2", "OSC2 Semi", "OSC2 Tune", "OSC1 Level", "OSC2 Level", "Noise Level", "Cutoff", "Resonance", "EG1 Int", "Kbd Trk", "Amp Level", "Panpot", "EG1 Attack", "EG1 Decay", "EG1 Sustain", "EG1 Release", "EG2 Attack", "EG2 Decay", "EG2 Sustain", "EG2 Release", "LFO1 Freq", "LFO2 Freq", "Patch1 Int", "Patch2 Int", "Patch3 Int", "Patch4 Int"};
        return (index < 31) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seq1Motion") == 0)
    {
        static constexpr const char* labels[] = {"Step", "Smooth"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seq2Dest") == 0)
    {
        static constexpr const char* labels[] = {"None", "Pitch", "StepLength", "Portamento", "OSC1 Ctrl1", "OSC1 Ctrl2", "OSC2 Semi", "OSC2 Tune", "OSC1 Level", "OSC2 Level", "Noise Level", "Cutoff", "Resonance", "EG1 Int", "Kbd Trk", "Amp Level", "Panpot", "EG1 Attack", "EG1 Decay", "EG1 Sustain", "EG1 Release", "EG2 Attack", "EG2 Decay", "EG2 Sustain", "EG2 Release", "LFO1 Freq", "LFO2 Freq", "Patch1 Int", "Patch2 Int", "Patch3 Int", "Patch4 Int"};
        return (index < 31) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seq2Motion") == 0)
    {
        static constexpr const char* labels[] = {"Step", "Smooth"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seq3Dest") == 0)
    {
        static constexpr const char* labels[] = {"None", "Pitch", "StepLength", "Portamento", "OSC1 Ctrl1", "OSC1 Ctrl2", "OSC2 Semi", "OSC2 Tune", "OSC1 Level", "OSC2 Level", "Noise Level", "Cutoff", "Resonance", "EG1 Int", "Kbd Trk", "Amp Level", "Panpot", "EG1 Attack", "EG1 Decay", "EG1 Sustain", "EG1 Release", "EG2 Attack", "EG2 Decay", "EG2 Sustain", "EG2 Release", "LFO1 Freq", "LFO2 Freq", "Patch1 Int", "Patch2 Int", "Patch3 Int", "Patch4 Int"};
        return (index < 31) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "seq3Motion") == 0)
    {
        static constexpr const char* labels[] = {"Step", "Smooth"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2VoiceMode") == 0)
    {
        static constexpr const char* labels[] = {"Mono", "Poly", "Unison"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2TriggerMode") == 0)
    {
        static constexpr const char* labels[] = {"Single", "Multi"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2KeyPriority") == 0)
    {
        static constexpr const char* labels[] = {"Last", "Low", "High", "Last"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Osc1Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Triangle", "Sine", "VoxWave", "DWGS", "Noise", "AudioIn"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Osc2Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Triangle"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Osc2ModType") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Ring", "Sync", "CrossMod"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2FilterType") == 0)
    {
        static constexpr const char* labels[] = {"LPF24", "LPF12", "BPF12", "HPF12"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Lfo1Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Triangle", "SampleHold"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Lfo1KeySync") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Timbre", "Voice"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Lfo1SyncNote") == 0)
    {
        static constexpr const char* labels[] = {"1/1", "3/4", "1/2", "1/2T", "1/4", "1/4T", "1/8", "1/8T", "1/16", "1/16T", "1/32", "1/32T", "1/64", "1/64T", "1/128"};
        return (index < 15) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Lfo2Wave") == 0)
    {
        static constexpr const char* labels[] = {"Saw", "Square", "Sine", "SampleHold"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Lfo2KeySync") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Timbre", "Voice"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Lfo2SyncNote") == 0)
    {
        static constexpr const char* labels[] = {"1/1", "3/4", "1/2", "1/2T", "1/4", "1/4T", "1/8", "1/8T", "1/16", "1/16T", "1/32", "1/32T", "1/64", "1/64T", "1/128"};
        return (index < 15) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch1Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch1Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch2Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch2Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch3Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch3Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch4Source") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Patch4Destination") == 0)
    {
        static constexpr const char* labels[] = {"Pitch", "OSC2 Pitch", "OSC1 Ctrl1", "Noise Level", "Cutoff", "Amp", "Pan", "LFO2 Freq"};
        return (index < 8) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2ModSeqType") == 0)
    {
        static constexpr const char* labels[] = {"Forward", "Reverse", "Bounce", "Random"};
        return (index < 4) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2ModSeqResolution") == 0)
    {
        static constexpr const char* labels[] = {"1/48", "1/32", "1/24", "1/16", "1/12", "1/8", "1/6", "1/4", "1/3", "1/2", "3/4", "1/1", "3/2", "2/1", "3/1", "4/1"};
        return (index < 16) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2SeqRunMode") == 0)
    {
        static constexpr const char* labels[] = {"1Shot", "Loop"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2SeqKeySync") == 0)
    {
        static constexpr const char* labels[] = {"Off", "Timbre", "Voice"};
        return (index < 3) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Seq1Dest") == 0)
    {
        static constexpr const char* labels[] = {"None", "Pitch", "StepLength", "Portamento", "OSC1 Ctrl1", "OSC1 Ctrl2", "OSC2 Semi", "OSC2 Tune", "OSC1 Level", "OSC2 Level", "Noise Level", "Cutoff", "Resonance", "EG1 Int", "Kbd Trk", "Amp Level", "Panpot", "EG1 Attack", "EG1 Decay", "EG1 Sustain", "EG1 Release", "EG2 Attack", "EG2 Decay", "EG2 Sustain", "EG2 Release", "LFO1 Freq", "LFO2 Freq", "Patch1 Int", "Patch2 Int", "Patch3 Int", "Patch4 Int"};
        return (index < 31) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Seq1Motion") == 0)
    {
        static constexpr const char* labels[] = {"Step", "Smooth"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Seq2Dest") == 0)
    {
        static constexpr const char* labels[] = {"None", "Pitch", "StepLength", "Portamento", "OSC1 Ctrl1", "OSC1 Ctrl2", "OSC2 Semi", "OSC2 Tune", "OSC1 Level", "OSC2 Level", "Noise Level", "Cutoff", "Resonance", "EG1 Int", "Kbd Trk", "Amp Level", "Panpot", "EG1 Attack", "EG1 Decay", "EG1 Sustain", "EG1 Release", "EG2 Attack", "EG2 Decay", "EG2 Sustain", "EG2 Release", "LFO1 Freq", "LFO2 Freq", "Patch1 Int", "Patch2 Int", "Patch3 Int", "Patch4 Int"};
        return (index < 31) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Seq2Motion") == 0)
    {
        static constexpr const char* labels[] = {"Step", "Smooth"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Seq3Dest") == 0)
    {
        static constexpr const char* labels[] = {"None", "Pitch", "StepLength", "Portamento", "OSC1 Ctrl1", "OSC1 Ctrl2", "OSC2 Semi", "OSC2 Tune", "OSC1 Level", "OSC2 Level", "Noise Level", "Cutoff", "Resonance", "EG1 Int", "Kbd Trk", "Amp Level", "Panpot", "EG1 Attack", "EG1 Decay", "EG1 Sustain", "EG1 Release", "EG2 Attack", "EG2 Decay", "EG2 Sustain", "EG2 Release", "LFO1 Freq", "LFO2 Freq", "Patch1 Int", "Patch2 Int", "Patch3 Int", "Patch4 Int"};
        return (index < 31) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "t2Seq3Motion") == 0)
    {
        static constexpr const char* labels[] = {"Step", "Smooth"};
        return (index < 2) ? labels[index] : nullptr;
    }
    if (strcmp(paramId, "vocoderModSource") == 0)
    {
        static constexpr const char* labels[] = {"EG1", "EG2", "LFO1", "LFO2", "Velocity", "KBD Track", "Pitch Bend", "Mod Wheel"};
        return (index < 8) ? labels[index] : nullptr;
    }
    return nullptr;
}

// All parameter IDs as array (for iteration)
inline std::array<const char*, 342> getAllParamIds()
{
    return {"masterVolume", "synthMode", "voiceMode", "triggerMode", "keyPriority", "unisonDetune", "unisonSpread", "portamentoTime", "portamentoOn", "osc1Wave", "osc1DwgsWave", "osc1Ctrl1", "osc1Ctrl2", "osc2Wave", "osc2ModType", "osc2Semitone", "osc2Tune", "mixOsc1Level", "mixOsc2Level", "mixNoiseLevel", "filterType", "filterCutoff", "filterResonance", "filterEg1Int", "filterKeyTrack", "ampLevel", "ampPan", "ampDistortion", "ampKeyTrack", "eg1Attack", "eg1Decay", "eg1Sustain", "eg1Release", "eg1Reset", "eg2Attack", "eg2Decay", "eg2Sustain", "eg2Release", "eg2Reset", "lfo1Wave", "lfo1Freq", "lfo1KeySync", "lfo1TempoSync", "lfo1SyncNote", "lfo2Wave", "lfo2Freq", "lfo2KeySync", "lfo2TempoSync", "lfo2SyncNote", "eqLowFreq", "eqLowGain", "eqHighFreq", "eqHighGain", "modFxOn", "modFxType", "modFxSpeed", "modFxDepth", "modFxFeedback", "delayOn", "delayType", "delayTime", "delayDepth", "delayFeedback", "delayTempoSync", "delaySyncNote", "arpOn", "arpType", "arpRange", "arpGate", "arpLatch", "arpResolution", "arpSwing", "arpKeySync", "arpTarget", "arpLastStep", "arpStep1", "arpStep2", "arpStep3", "arpStep4", "arpStep5", "arpStep6", "arpStep7", "arpStep8", "modSeqResolution", "assignablePedal", "assignableSwitch", "patch1Source", "patch1Destination", "patch1Intensity", "patch2Source", "patch2Destination", "patch2Intensity", "patch3Source", "patch3Destination", "patch3Intensity", "patch4Source", "patch4Destination", "patch4Intensity", "modSeqOn", "modSeqType", "synthVocoderMode", "vocoderCarrierSrc", "vocoderFormantShift", "vocoderHpfLevel", "vocoderGateSense", "vocoderDirectLevel", "vocoderBandLevel1", "vocoderBandLevel2", "vocoderBandLevel3", "vocoderBandLevel4", "vocoderBandLevel5", "vocoderBandLevel6", "vocoderBandLevel7", "vocoderBandLevel8", "vocoderBandLevel9", "vocoderBandLevel10", "vocoderBandLevel11", "vocoderBandLevel12", "vocoderBandLevel13", "vocoderBandLevel14", "vocoderBandLevel15", "vocoderBandLevel16", "timbreMode", "timbreVoices", "splitPoint", "scaleKey", "scaleType", "filterVelo", "ampVelo", "seqLastStep", "seqRunMode", "seqKeySync", "seq1Dest", "seq1Motion", "seq1Step1", "seq1Step2", "seq1Step3", "seq1Step4", "seq1Step5", "seq1Step6", "seq1Step7", "seq1Step8", "seq1Step9", "seq1Step10", "seq1Step11", "seq1Step12", "seq1Step13", "seq1Step14", "seq1Step15", "seq1Step16", "seq2Dest", "seq2Motion", "seq2Step1", "seq2Step2", "seq2Step3", "seq2Step4", "seq2Step5", "seq2Step6", "seq2Step7", "seq2Step8", "seq2Step9", "seq2Step10", "seq2Step11", "seq2Step12", "seq2Step13", "seq2Step14", "seq2Step15", "seq2Step16", "seq3Dest", "seq3Motion", "seq3Step1", "seq3Step2", "seq3Step3", "seq3Step4", "seq3Step5", "seq3Step6", "seq3Step7", "seq3Step8", "seq3Step9", "seq3Step10", "seq3Step11", "seq3Step12", "seq3Step13", "seq3Step14", "seq3Step15", "seq3Step16", "t2VoiceMode", "t2TriggerMode", "t2KeyPriority", "t2UnisonDetune", "t2PortamentoTime", "t2Osc1Wave", "t2Osc1DwgsWave", "t2Osc1Ctrl1", "t2Osc1Ctrl2", "t2Osc2Wave", "t2Osc2ModType", "t2Osc2Semitone", "t2Osc2Tune", "t2MixOsc1Level", "t2MixOsc2Level", "t2MixNoiseLevel", "t2FilterType", "t2FilterCutoff", "t2FilterResonance", "t2FilterEg1Int", "t2FilterKeyTrack", "t2FilterVelo", "t2AmpLevel", "t2AmpPan", "t2AmpDistortion", "t2AmpKeyTrack", "t2AmpVelo", "t2Eg1Attack", "t2Eg1Decay", "t2Eg1Sustain", "t2Eg1Release", "t2Eg1Reset", "t2Eg2Attack", "t2Eg2Decay", "t2Eg2Sustain", "t2Eg2Release", "t2Eg2Reset", "t2Lfo1Wave", "t2Lfo1Freq", "t2Lfo1KeySync", "t2Lfo1TempoSync", "t2Lfo1SyncNote", "t2Lfo2Wave", "t2Lfo2Freq", "t2Lfo2KeySync", "t2Lfo2TempoSync", "t2Lfo2SyncNote", "t2Patch1Source", "t2Patch1Destination", "t2Patch1Intensity", "t2Patch2Source", "t2Patch2Destination", "t2Patch2Intensity", "t2Patch3Source", "t2Patch3Destination", "t2Patch3Intensity", "t2Patch4Source", "t2Patch4Destination", "t2Patch4Intensity", "t2ModSeqOn", "t2ModSeqType", "t2ModSeqResolution", "t2SeqLastStep", "t2SeqRunMode", "t2SeqKeySync", "t2Seq1Dest", "t2Seq1Motion", "t2Seq1Step1", "t2Seq1Step2", "t2Seq1Step3", "t2Seq1Step4", "t2Seq1Step5", "t2Seq1Step6", "t2Seq1Step7", "t2Seq1Step8", "t2Seq1Step9", "t2Seq1Step10", "t2Seq1Step11", "t2Seq1Step12", "t2Seq1Step13", "t2Seq1Step14", "t2Seq1Step15", "t2Seq1Step16", "t2Seq2Dest", "t2Seq2Motion", "t2Seq2Step1", "t2Seq2Step2", "t2Seq2Step3", "t2Seq2Step4", "t2Seq2Step5", "t2Seq2Step6", "t2Seq2Step7", "t2Seq2Step8", "t2Seq2Step9", "t2Seq2Step10", "t2Seq2Step11", "t2Seq2Step12", "t2Seq2Step13", "t2Seq2Step14", "t2Seq2Step15", "t2Seq2Step16", "t2Seq3Dest", "t2Seq3Motion", "t2Seq3Step1", "t2Seq3Step2", "t2Seq3Step3", "t2Seq3Step4", "t2Seq3Step5", "t2Seq3Step6", "t2Seq3Step7", "t2Seq3Step8", "t2Seq3Step9", "t2Seq3Step10", "t2Seq3Step11", "t2Seq3Step12", "t2Seq3Step13", "t2Seq3Step14", "t2Seq3Step15", "t2Seq3Step16", "vocoderHpfGate", "vocoderThreshold", "vocoderCutoff", "vocoderResonance", "vocoderModSource", "vocoderModInt", "vocoderEfSense", "vocoderHold", "vocoderBandPan1", "vocoderBandPan2", "vocoderBandPan3", "vocoderBandPan4", "vocoderBandPan5", "vocoderBandPan6", "vocoderBandPan7", "vocoderBandPan8", "vocoderBandPan9", "vocoderBandPan10", "vocoderBandPan11", "vocoderBandPan12", "vocoderBandPan13", "vocoderBandPan14", "vocoderBandPan15", "vocoderBandPan16", "pitchTranspose", "pitchTune", "pitchBendRange", "vibratoInt", "ampGate", "t2PitchTranspose", "t2PitchTune", "t2PitchBendRange", "t2VibratoInt", "t2AmpGate", "t2PortamentoOn", "t2UnisonSpread", "kbdOctave"};
}

} // namespace ABD::BankManager::ParameterRegistry
