/**
 * @file standaloneModelAssets.js
 * @brief Logos, portadas y catálogo estático de modelos para ABDBankManager Standalone.
 */

import { allModelContracts } from "@abdsynths/shared/bank-manager-contracts";
import { buildModelCatalogFromContracts } from "@abdsynths/shared/components/BankManager/contractBankHelper.js";
import behringerLogo from "@abdsynths/shared/assets/brands/behringer-logo-white.svg";
import behringerLogoDark from "@abdsynths/shared/assets/brands/behringer-logo-black.svg";
import casioLogo from "@abdsynths/shared/assets/brands/casio-logo-white.svg";
import casioLogoDark from "@abdsynths/shared/assets/brands/casio-logo-black.svg";
import korgLogo from "@abdsynths/shared/assets/brands/korg-logo-white.svg";
import korgLogoDark from "@abdsynths/shared/assets/brands/korg-logo-black.svg";
import rolandLogo from "@abdsynths/shared/assets/brands/roland-logo-white.svg";
import rolandLogoDark from "@abdsynths/shared/assets/brands/roland-logo-black.svg";
import yamahaLogo from "@abdsynths/shared/assets/brands/yamaha-logo-white.svg";
import yamahaLogoDark from "@abdsynths/shared/assets/brands/yamaha-logo-black.svg";
import dm12Cover from "@abdsynths/shared/assets/models/behringer-deepmind12.webp";
import dm12dCover from "@abdsynths/shared/assets/models/behringer-deepmind12d.webp";
import dm6Cover from "@abdsynths/shared/assets/models/behringer-deepmind6.webp";
import pro800Cover from "@abdsynths/shared/assets/models/behringer-pro800.webp";
import cz101Cover from "@abdsynths/shared/assets/models/casio-cz101.webp";
import cz1000Cover from "@abdsynths/shared/assets/models/casio-cz1000.webp";
import cz5000Cover from "@abdsynths/shared/assets/models/casio-cz5000.webp";
import cz1Cover from "@abdsynths/shared/assets/models/casio-cz1.webp";
import ms2000Cover from "@abdsynths/shared/assets/models/korg-ms2000.webp";
import microkorgCover from "@abdsynths/shared/assets/models/korg-microkorg.webp";
import prophecyCover from "@abdsynths/shared/assets/models/korg-prophecy.webp";
import juno60Cover from "@abdsynths/shared/assets/models/roland-juno-60.webp";
import juno6Cover from "@abdsynths/shared/assets/models/roland-juno-6.webp";
import juno106Cover from "@abdsynths/shared/assets/models/roland-juno-106.webp";
import d50Cover from "@abdsynths/shared/assets/models/roland-d50.webp";
import cm32Cover from "@abdsynths/shared/assets/models/roland-cm32.webp";
import airaCover from "@abdsynths/shared/assets/models/roland-airamodular.webp";
import dx7Cover from "@abdsynths/shared/assets/models/yamaha-dx7.webp";
import eurorackCover from "@abdsynths/shared/assets/models/generic-eurorack.webp";
import mcxCover from "@abdsynths/shared/assets/models/generic-drum-machine.webp";

const BRAND_LOGOS = {
  Behringer: behringerLogo,
  Casio: casioLogo,
  Korg: korgLogo,
  Roland: rolandLogo,
  Yamaha: yamahaLogo,
};
const BRAND_LOGOS_LIGHT = {
  Behringer: behringerLogoDark,
  Casio: casioLogoDark,
  Korg: korgLogoDark,
  Roland: rolandLogoDark,
  Yamaha: yamahaLogoDark,
};

const MODEL_COVERS = {
  "behringer-deepmind12": dm12Cover,
  "behringer-deepmind12d": dm12dCover,
  "behringer-deepmind6": dm6Cover,
  "behringer-pro800": pro800Cover,
  "casio-cz101": cz101Cover,
  "casio-cz1000": cz1000Cover,
  "casio-cz5000": cz5000Cover,
  "casio-cz1": cz1Cover,
  "korg-ms2000": ms2000Cover,
  "korg-microkorg": microkorgCover,
  "korg-prophecy": prophecyCover,
  "roland-juno60": juno60Cover,
  "roland-juno6": juno6Cover,
  "roland-juno106": juno106Cover,
  "roland-d50": d50Cover,
  "roland-cm32l": cm32Cover,
  "roland-aira-modular": airaCover,
  "yamaha-dx7": dx7Cover,
  "abd-modular": eurorackCover,
  "abd-mcx0x": mcxCover,
};

export const STANDALONE_CONTRACTS = allModelContracts;

const ABD_SYNTHS_CATALOG = [
  {
    modelId: "abdeep",
    brand: "ABDSynths",
    modelName: "ABDEep",
    compatibleModels: ["behringer-deepmind12", "behringer-deepmind12d", "behringer-deepmind6"],
    brandLogoUrl: "",
    modelCoverUrl: dm12Cover,
  },
  {
    modelId: "abd-ms2000",
    brand: "ABDSynths",
    modelName: "ABDMS2000",
    compatibleModels: ["korg-ms2000", "korg-microkorg"],
    brandLogoUrl: "",
    modelCoverUrl: ms2000Cover,
  },
  {
    modelId: "abd-cz101",
    brand: "ABDSynths",
    modelName: "ABDCZ101",
    compatibleModels: ["casio-cz101", "casio-cz1000", "casio-cz5000", "casio-cz1"],
    brandLogoUrl: "",
    modelCoverUrl: cz101Cover,
  },
  {
    modelId: "abd-junio601",
    brand: "ABDSynths",
    modelName: "ABDJUNiO601",
    compatibleModels: ["roland-juno60", "roland-juno6", "roland-juno106"],
    brandLogoUrl: "",
    modelCoverUrl: juno60Cover,
  },
];

export const STANDALONE_MODEL_CATALOG = [
  ...ABD_SYNTHS_CATALOG,
  ...buildModelCatalogFromContracts(allModelContracts, { brandLogos: BRAND_LOGOS, modelCovers: MODEL_COVERS }).map(
    (m) => ({
      ...m,
      brandLogoLightUrl: BRAND_LOGOS_LIGHT[m.brand] || "",
    }),
  ),
];
