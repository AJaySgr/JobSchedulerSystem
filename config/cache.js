import NodeCache from 'node-cache'

export const tokenCache = new NodeCache({
    stdTTL: 0,
    checkperiod: 600,
    useClones: false
})

export const leaseCache = new NodeCache({
    stdTTL: 15,      // lease lifetime in seconds
    checkperiod: 5  // cleanup frequency
})