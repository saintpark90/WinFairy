export const LOCAL_MOCK_USER_ID = 'local-kakao-user'
export const LOCAL_SESSION_STORAGE_KEY = 'winfairy-local-session'

export function isLocalDevHost() {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1'
}

export function isLocalMockUser(userOrId) {
  const id = typeof userOrId === 'string' ? userOrId : userOrId?.id
  return id === LOCAL_MOCK_USER_ID
}

export function createLocalMockSession() {
  return {
    user: {
      id: LOCAL_MOCK_USER_ID,
      email: 'local-kakao@example.com',
      user_metadata: {
        nickname: '로컬테스트',
        avatar_url:
          typeof window !== 'undefined'
            ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}recap/emblems/HH.png`
            : '',
      },
    },
  }
}
