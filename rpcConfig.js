// Central place for all RPC endpoints.
// NOTE: only Ethereum Mainnet (netId1) is actively used by this deployment,
// other networks are kept for config completeness only.
//
// Keys are read from the environment at BUILD time (nuxt generate inlines them
// into the client bundle) and at run time by the cache-updater scripts. A provider
// whose key is missing is left out instead of producing a `.../v3/undefined` URL.
const {
  ANKR_KEY,
  INFURA_KEY,
  ALCHEMY_MAINNET_KEY,
  ALCHEMY_POLYGON_KEY,
  ALCHEMY_OPTIMISM_KEY,
  ALCHEMY_ARBITRUM_KEY,
  ALCHEMY_GOERLI_KEY
} = process.env

// Returns { [id]: { name, url } } only when `key` is set, otherwise {}.
const keyed = (id, name, key, buildUrl) => (key ? { [id]: { name, url: buildUrl(key) } } : {})

export default {
  netId1: {
    // Keyless public endpoints: the first one that passes `checkRpc` is preselected,
    // so the order here is the preference order (see store/settings.js).
    PublicNode: {
      name: 'PublicNode',
      url: 'https://ethereum-rpc.publicnode.com'
    },
    dRPC: {
      name: 'dRPC',
      url: 'https://eth.drpc.org'
    },
    '1RPC': {
      name: '1RPC',
      url: 'https://1rpc.io/eth'
    },
    Flashbots: {
      name: 'Flashbots Protect',
      url: 'https://rpc.flashbots.net'
    },
    // Optional keyed providers, included only when the key is present in the environment.
    ...keyed('Ankr', 'Ankr', ANKR_KEY, (k) => `https://rpc.ankr.com/eth/${k}`),
    ...keyed('Infura', 'Infura', INFURA_KEY, (k) => `https://mainnet.infura.io/v3/${k}`),
    ...keyed('Alchemy', 'Alchemy', ALCHEMY_MAINNET_KEY, (k) => `https://eth-mainnet.g.alchemy.com/v2/${k}`)
  },
  netId56: {
    publicRpc1: {
      name: 'BSC Public RPC 1',
      url: 'https://bsc-dataseed.binance.org/'
    },
    publicRpc2: {
      name: 'BSC Public RPC 2',
      url: 'https://bsc-dataseed1.defibit.io/'
    },
    publicRpc3: {
      name: 'BSC Public RPC 3',
      url: 'https://bsc-dataseed1.ninicoin.io/'
    }
  },
  netId137: {
    publicRpc: {
      name: 'Polygon Public RPC',
      url: 'https://polygon-rpc.com'
    },
    ...keyed('Infura', 'Infura', INFURA_KEY, (k) => `https://polygon-mainnet.infura.io/v3/${k}`),
    ...keyed(
      'Alchemy',
      'Alchemy',
      ALCHEMY_POLYGON_KEY,
      (k) => `https://polygon-mainnet.g.alchemy.com/v2/${k}`
    )
  },
  netId10: {
    publicRpc: {
      name: 'Optimism Public RPC',
      url: 'https://mainnet.optimism.io'
    },
    ...keyed('Alchemy', 'Alchemy', ALCHEMY_OPTIMISM_KEY, (k) => `https://opt-mainnet.g.alchemy.com/v2/${k}`),
    ...keyed('Infura', 'Infura', INFURA_KEY, (k) => `https://optimism-mainnet.infura.io/v3/${k}`)
  },
  netId42161: {
    Arbitrum: {
      name: 'Arbitrum Public RPC',
      url: 'https://arb1.arbitrum.io/rpc'
    },
    ...keyed('Alchemy', 'Alchemy', ALCHEMY_ARBITRUM_KEY, (k) => `https://arb-mainnet.g.alchemy.com/v2/${k}`),
    ...keyed('Infura', 'Infura', INFURA_KEY, (k) => `https://arbitrum-mainnet.infura.io/v3/${k}`)
  },
  netId100: {
    publicRpc: {
      name: 'Gnosis Chain RPC',
      url: 'https://rpc.gnosischain.com/tornado'
    }
  },
  netId43114: {
    publicRpc: {
      name: 'Avalanche RPC',
      url: 'https://api.avax.network/ext/bc/C/rpc'
    }
  },
  netId5: {
    // Goerli is deprecated; kept only for config completeness.
    ...keyed('Alchemy', 'Alchemy', ALCHEMY_GOERLI_KEY, (k) => `https://eth-goerli.g.alchemy.com/v2/${k}`)
  }
}
