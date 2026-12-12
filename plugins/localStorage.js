// ~/plugins/localStorage.js
import createPersistedState from 'vuex-persistedstate'

import { isStorageAvailable } from '@/utils'
import networkConfig from '@/networkConfig'

const { OLD_STORE_NAME, STORE_NAME = 'tornadoClassicV2' } = process.env

function migrate() {
  if (isStorageAvailable('localStorage') && OLD_STORE_NAME !== STORE_NAME) {
    const oldStore = localStorage[OLD_STORE_NAME]
    if (oldStore) {
      localStorage.setItem(STORE_NAME, oldStore)
      localStorage.removeItem(OLD_STORE_NAME)
    }
  }
}

// Only Ethereum mainnet is supported now. A browser that used another network
// before still has it in the saved state, which would point the app at a
// network config that no longer exists — reset such a state to mainnet.
function dropUnsupportedNetworks() {
  if (!isStorageAvailable('localStorage')) {
    return
  }

  try {
    const savedNetId = localStorage.getItem('netId')
    if (savedNetId && !networkConfig[`netId${savedNetId}`]) {
      localStorage.removeItem('netId')
    }

    const saved = JSON.parse(localStorage.getItem(STORE_NAME))
    if (!saved) {
      return
    }

    let isChanged = false

    if (saved.metamask && !networkConfig[`netId${saved.metamask.netId}`]) {
      delete saved.metamask
      // the selected instance belongs to the dropped network (e.g. bnb)
      if (saved.application) {
        delete saved.application.selectedStatistic
        delete saved.application.selectedInstance
      }
      isChanged = true
    }

    for (const key of Object.keys(saved.settings || {})) {
      if (/^netId\d+$/.test(key) && !networkConfig[key]) {
        delete saved.settings[key]
        isChanged = true
      }
    }

    if (isChanged) {
      localStorage.setItem(STORE_NAME, JSON.stringify(saved))
    }
  } catch (err) {
    console.error('dropUnsupportedNetworks', err.message)
  }
}

export default ({ store, isHMR }) => {
  if (isHMR) {
    return
  }

  if (!store.$isLoadedFromIPFS()) {
    const paths = [
      'metamask.netId',
      'application.selectedStatistic',
      'application.selectedInstance',
      'txHashKeeper',
      'settings',
      'account',
      'relayer.jobs',
      'encryptedNote.ui'
    ]

    migrate()
    dropUnsupportedNetworks()

    createPersistedState({
      key: STORE_NAME,
      paths
    })(store)
  }
}
