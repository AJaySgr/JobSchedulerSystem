/**
 * Computes retry backoff delay
 * FIXED        -> constant delay
 * EXPONENTIAL -> delay * 2^(attempt-1), capped
 */
export function computeBackoff(policy, attempt) {
    const baseDelay = policy.backoffDelayMs ?? 1000
    const maxDelay = policy.maxDelayMs ?? 60_000

    if (policy.backoffStrategy === 'FIXED') {
        return baseDelay
    }

    // EXPONENTIAL backoff with cap
    const delay = baseDelay * Math.pow(2, attempt - 1)
    return Math.min(delay, maxDelay)
}
