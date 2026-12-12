import { toBN } from 'web3-utils'

import relayerSchemas from './relayer'

const Ajv = require('ajv')
const ajv = new Ajv({ allErrors: true, schemas: relayerSchemas })

ajv.addKeyword({
  keyword: 'BN',
  validate: (schema, data) => {
    try {
      toBN(data)
      return true
    } catch (e) {
      return false
    }
  },
  errors: true
})

// Only Ethereum mainnet is supported, so there is a single relayer status schema.
function getRelayerValidateFunction() {
  return ajv.getSchema('defaultRelayer')
}

export default {
  getRelayerValidateFunction
}
