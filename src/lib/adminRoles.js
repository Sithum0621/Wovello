export const ADMIN_ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  AGENT: 'agent',
}

/**
 * Agent accounts cannot read the owner inbox, so they skip the email OTP step.
 * Flip this to false later if agent login should require OTP as well.
 */
export const AGENT_SKIPS_EMAIL_OTP = true

/** Agent accounts must use a long password because they skip inbox OTP. */
export const MIN_AGENT_PASSWORD_LENGTH = 16

export const INQUIRY_STATUSES = ['new', 'read', 'drafted', 'replied', 'won', 'lost']

export function normalizeAdminRole(role) {
  const value = String(role || '')
    .trim()
    .toLowerCase()
  if (value === ADMIN_ROLES.OWNER || value === ADMIN_ROLES.ADMIN || value === ADMIN_ROLES.AGENT) {
    return value
  }
  return ''
}

export function isAdminManager(role) {
  const normalized = normalizeAdminRole(role)
  return normalized === ADMIN_ROLES.OWNER || normalized === ADMIN_ROLES.ADMIN
}

export function isAdminOwner(role) {
  return normalizeAdminRole(role) === ADMIN_ROLES.OWNER
}

export function isAdminAgent(role) {
  return normalizeAdminRole(role) === ADMIN_ROLES.AGENT
}

export function canDeleteRecords(role) {
  return isAdminManager(role)
}

export function canPublishContent(role) {
  return isAdminManager(role)
}

export function canManageSettings(role) {
  return isAdminOwner(role)
}

export function canViewAuditLog(role) {
  return isAdminManager(role)
}

export function allowedInquiryStatuses(role) {
  if (isAdminAgent(role)) return ['drafted']
  if (isAdminManager(role)) return INQUIRY_STATUSES
  return []
}
