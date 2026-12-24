// sdk-react-core@5.23.0 points to a root declaration file that is missing from its npm package.
declare module '@dynamic-labs/sdk-react-core' {
  import type { ComponentType, ReactNode } from 'react';

  export const DynamicContextProvider: ComponentType<{
    settings: {
      environmentId: string;
      walletConnectors: Array<
        typeof import('@dynamic-labs/ethereum').EthereumWalletConnectors
      >;
    };
    children?: ReactNode;
  }>;

  export const DynamicWidget: ComponentType;
}
