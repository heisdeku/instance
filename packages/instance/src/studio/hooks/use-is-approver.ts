import {useCurrentUser} from 'sanity'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

export function useIsApprover(): boolean {
  const user = useCurrentUser()
  const {approverRoles} = useInstanceConfig()
  return Boolean(user?.roles.some((role) => approverRoles.includes(role.name)))
}
