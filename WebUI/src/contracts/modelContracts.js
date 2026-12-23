/**
 * ABD Bank Manager — Contracts (WebUI)
 *
 * Re-export de artefactos generados desde la fuente canónica TypeScript en
 * `ABDShared/Code/BankManager/Contracts/Models`. La WebUI se sirve estática:
 * el navegador no ejecuta TS, por eso el bundle se transpila con
 * `ABDBankManager/scripts/build_contracts_web.js` (`npm run generate`).
 *
 * No mantener datos duplicados aquí — editar en ABDShared y regenerar.
 */

export {
  allModelContracts as MODEL_CONTRACTS,
  modelContractMap,
  getModelContract,
  getCompatibleModels,
  getHardwareIds,
  getContractsForManufacturer,
  getMidiConfig,
} from "./gen/modelContracts.gen.js";

export { contractRegistryData } from "./gen/contractRegistry.gen.js";
