/**
 * Adaptador sobre ABDShared/Code/BankManager/Core/bankStats.js inyectando parameterSchema del modelRegistry.
 */
import { computeBankStats as computeCoreBankStats } from "@abdsynths/shared/bank-manager-core/bankStats.js";
import { getParameterSchema, hasParameterSchema } from "./modelRegistry.js";

export function computeBankStats(patches, contract = null) {
  let schema = null;
  if (contract?.modelId && hasParameterSchema(contract.modelId)) {
    try {
      schema = getParameterSchema(contract.modelId);
    } catch {
      schema = null;
    }
  }
  return computeCoreBankStats(patches, contract, schema);
}
