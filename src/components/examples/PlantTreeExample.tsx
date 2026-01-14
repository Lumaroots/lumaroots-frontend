/**
 * Example Component: Plant Tree with Wallet Signature
 * 
 * This component demonstrates the complete flow of:
 * 1. User connects wallet via Privy
 * 2. User signs message to prove wallet ownership
 * 3. Backend verifies signature and plants tree via Tree Nation API
 */

import { useState } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { useWalletSignature } from '@/hooks/useWalletSignature';
import { plantTreeAPI, type TreePlantingResult } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TreeIcon, SeedlingIcon, LockIcon, CelebrationIcon } from '@/components/ui/Icons';

export function PlantTreeExample() {
  const { authenticated, login, user } = usePrivy();
  const { signForAction, isSigning, error: signError } = useWalletSignature();
  
  const [isPlanting, setIsPlanting] = useState(false);
  const [result, setResult] = useState<TreePlantingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePlantTree = async () => {
    // Step 1: Check authentication
    if (!authenticated) {
      await login();
      return;
    }

    try {
      setIsPlanting(true);
      setError(null);
      setResult(null);

      // Step 2: Sign message to prove wallet ownership
      const signedData = await signForAction('Plant tree');

      // Step 3: Call backend API with signature
      const response = await plantTreeAPI({
        ...signedData,
        collection_id: 123, // Your Tree Nation collection ID
        trees: 1,
        // Optional: Add blockchain transaction hash if payment required
        // transactionHash: '0x...',
      });

      if (response.success && response.data) {
        setResult(response.data);
      } else {
        throw new Error(response.error || 'Failed to plant tree');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Failed to plant tree:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsPlanting(false);
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Plant a Tree</h2>

      {!authenticated && (
        <div className="mb-4">
          <p className="text-gray-600 mb-4">
            Connect your wallet to plant a tree
          </p>
          <Button onClick={() => login()} className="w-full">
            Connect Wallet
          </Button>
        </div>
      )}

      {authenticated && user?.wallet?.address && (
        <div className="space-y-4">
          <div className="bg-gray-100 p-3 rounded">
            <p className="text-sm text-gray-600">Connected Wallet:</p>
            <p className="font-mono text-sm">
              {user.wallet.address.slice(0, 6)}...{user.wallet.address.slice(-4)}
            </p>
          </div>

          <Button
            onClick={handlePlantTree}
            disabled={isPlanting || isSigning}
            className="w-full flex items-center justify-center gap-2"
          >
            {isSigning
              ? <><LockIcon size={18} /> Please sign message...</>
              : isPlanting
              ? <><SeedlingIcon size={18} /> Planting tree...</>
              : <><TreeIcon size={18} /> Plant Tree</>}
          </Button>

          {signError && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-sm text-red-600">
                <strong>Signature Error:</strong> {signError}
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-sm text-red-600">
                <strong>Error:</strong> {error}
              </p>
            </div>
          )}

          {result && (
            <div className="bg-green-50 border border-green-200 rounded p-4">
              <h3 className="font-bold text-green-800 mb-2 flex items-center gap-2">
                <CelebrationIcon size={20} /> Tree Planted Successfully!
              </h3>
              <div className="space-y-2 text-sm">
                <p>
                  <strong>Tree ID:</strong> {result.tree_id}
                </p>
                <p>
                  <strong>Species:</strong> {result.species_name}
                </p>
                <p>
                  <strong>Project:</strong> {result.project_name}
                </p>
                <a
                  href={result.certificate_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-3"
                >
                  <Button variant="outline" className="w-full">
                    View Certificate 📜
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="font-semibold mb-2">How it works:</h3>
        <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
          <li>Connect your wallet via Privy</li>
          <li>Sign a message to prove wallet ownership</li>
          <li>Backend verifies signature cryptographically</li>
          <li>Backend calls Tree Nation API to plant tree</li>
          <li>You receive a certificate for your tree!</li>
        </ol>
      </div>
    </Card>
  );
}
