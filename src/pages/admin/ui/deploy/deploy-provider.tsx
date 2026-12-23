import type { ReactNode } from 'react';
import { createContext, use } from 'react';
import { useDeployProgress } from './use-deploy-progress';

type Deploy = ReturnType<typeof useDeployProgress>;

const DeployContext = createContext<Deploy | null>(null);

export function DeployProvider({ children }: { children: ReactNode }) {
  return <DeployContext value={useDeployProgress()}>{children}</DeployContext>;
}

export function useDeploy() {
  const deploy = use(DeployContext);
  if (!deploy) {
    throw new Error('useDeploy needs a DeployProvider');
  }
  return deploy;
}
