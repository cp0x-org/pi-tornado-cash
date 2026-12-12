// Central place for all RPC endpoints.
// NOTE: this deployment supports Ethereum Mainnet (netId1) only.
//
// Keys are read from the environment at BUILD time (nuxt generate inlines them
// into the client bundle) and at run time by the cache-updater scripts. A provider
// whose key is missing is left out instead of producing a `.../v3/undefined` URL.
const { ANKR_KEY, INFURA_KEY, ALCHEMY_MAINNET_KEY } = process.env

// Returns { [id]: { name, url } } only when `key` is set, otherwise {}.
const keyed = (id, name, key, buildUrl) => (key ? { [id]: { name, url: buildUrl(key) } } : {})

export default {
  netId1: {
    // The first entry that passes `checkRpc` is preselected, so the order here is the
    // preference order (see store/settings.js): the keyed Ankr endpoint when a key is
    // configured, then keyless public endpoints as fallbacks.
    ...keyed('Ankr', 'Ankr', ANKR_KEY, (k) => `https://rpc.ankr.com/eth/${k}`),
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
    ...keyed('Infura', 'Infura', INFURA_KEY, (k) => `https://mainnet.infura.io/v3/${k}`),
    ...keyed('Alchemy', 'Alchemy', ALCHEMY_MAINNET_KEY, (k) => `https://eth-mainnet.g.alchemy.com/v2/${k}`)
  }
}
