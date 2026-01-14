import { useState } from "react";
import { useNFTCertificates } from "@/hooks/useNFTCertificates";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { LUMAROOTS_ADDRESS } from "@/config/contract";
import { Tooltip, GrowthStageIndicator } from "@/components/ui";
import { shareCertificate } from "@/services/share.service";
import { getGrowthStageInfo } from "@/utils/treeGrowth";
import { 
  CertificateIcon, 
  LockIcon, 
  WarningIcon, 
  SeedlingIcon, 
  TreeIcon, 
  HomeIcon,
  ArrowRightIcon,
  RefreshIcon,
  InfoIcon
} from "@/components/ui/Icons";

export function CertificatesTab() {
  const { wallets } = useWallets();
  const { login } = usePrivy();
  const isConnected = wallets.length > 0;
  const { certificates, isLoading, error, refetch } = useNFTCertificates();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    // Add small delay for UX feedback
    setTimeout(() => setIsRefreshing(false), 500);
  };

  if (!isConnected) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <CertificateIcon size={28} /> NFT Certificates
        </h2>
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="mb-4 flex justify-center"><LockIcon size={56} /></div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
            Sign In to View Certificates
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Get started to view your tree certificates
          </p>
          <button
            onClick={login}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
          >
            Get Started
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <CertificateIcon size={28} /> NFT Certificates
        </h2>
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">
            Loading your certificates from blockchain...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <CertificateIcon size={28} /> NFT Certificates
        </h2>
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-red-200 dark:border-red-800">
          <div className="mb-4 flex justify-center"><WarningIcon size={56} /></div>
          <p className="text-red-600 dark:text-red-400 mb-4">
            Error loading certificates
          </p>
          <button
            onClick={refetch}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div data-tutorial="certificates-gallery" className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <CertificateIcon size={28} /> NFT Certificates
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            title="Refresh certificates"
          >
            <RefreshIcon size={20} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
          <span className="text-sm text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full font-medium">
            {certificates.length} certificate{certificates.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Hint for newly minted certificates */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm">
        <InfoIcon size={18} className="text-blue-500 shrink-0 mt-0.5" />
        <p className="text-blue-700 dark:text-blue-300">
          <span className="font-medium">Just minted?</span> It may take a few moments for new certificates to appear. 
          Click the refresh button if your certificate isn't showing.
        </p>
      </div>

      {/* Navigation to Garden */}
      <button
        onClick={() => window.location.hash = '#garden'}
        className="w-full bg-linear-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white rounded-xl shadow-lg p-3 transition-all hover:scale-[1.02] hover:shadow-xl"
      >
        <div className="flex items-center justify-center gap-3">
          <HomeIcon size={24} />
          <span className="font-semibold">Go to My Garden</span>
          <ArrowRightIcon size={20} />
        </div>
      </button>

      {certificates.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="mb-4 flex justify-center"><SeedlingIcon size={64} /></div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
            No Certificates Yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Plant a tree to receive your first NFT certificate!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#donate"
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
            >
              Plant a Tree <TreeIcon size={20} />
            </a>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              <RefreshIcon size={20} className={isRefreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
            Just planted? Click refresh to check for new certificates.
          </p>
        </div>
      ) : (
        <div data-tutorial="certificates-detail" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.tokenId.toString()}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all hover:scale-[1.02] border border-gray-100 dark:border-gray-700"
            >
              {/* Certificate Image */}
              <div className="aspect-4/5 bg-linear-to-br from-green-100 to-emerald-200 dark:from-green-900/30 dark:to-emerald-900/30 relative">
                {cert.metadata?.image ? (
                  <img
                    src={cert.metadata.image}
                    alt={cert.metadata.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="mb-2 flex justify-center"><TreeIcon size={64} /></div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">
                        Loading image...
                      </p>
                    </div>
                  </div>
                )}
                {/* Token ID Badge */}
                <div className="absolute top-3 right-3 bg-black/60 text-white px-2 py-1 rounded-full text-xs font-medium">
                  NFT #{cert.tokenId.toString()}
                </div>
              </div>

              {/* Certificate Info */}
              <div className="p-4 space-y-3">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                  {cert.metadata?.name || `LumaRoots Tree #${cert.purchaseId.toString()}`}
                </h3>

                {/* Growth Stage Indicator */}
                {cert.metadata?.properties?.planted_at && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <GrowthStageIndicator 
                      growthInfo={getGrowthStageInfo(cert.metadata.properties.planted_at)}
                      variant="compact"
                    />
                  </div>
                )}

                {cert.metadata && (
                  <div className="space-y-2 text-sm">
                    {cert.metadata.attributes.slice(0, 4).map((attr) => (
                      <div
                        key={attr.trait_type}
                        className="flex justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        <span className="text-gray-500 dark:text-gray-400">
                          {attr.trait_type}:
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {attr.value}
                          {attr.trait_type.includes("CO2") ? " kg" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div data-tutorial="certificates-share" className="pt-3 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex flex-wrap justify-center gap-2">
                    {/* Share Button with Image */}
                    <Tooltip content="Share on X with Image" position="top">
                      <button
                        onClick={() => shareCertificate({
                          treeName: cert.metadata?.name || 'tree',
                          location: cert.metadata?.attributes?.find(a => a.trait_type === 'Location')?.value as string,
                          co2Offset: cert.metadata?.attributes?.find(a => a.trait_type === 'CO2 Offset')?.value as string || '0',
                          plantedDate: cert.metadata?.attributes?.find(a => a.trait_type === 'Planted Date')?.value as string,
                          treeImageUrl: cert.metadata?.image,
                          tokenId: cert.tokenId.toString(),
                        })}
                        className="px-3 py-1.5 bg-black dark:bg-gray-900 text-white rounded-lg text-xs font-medium hover:bg-gray-800 dark:hover:bg-gray-800 transition-colors inline-flex items-center gap-1.5"
                      >
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                        Share
                      </button>
                    </Tooltip>
                    
                    {/* Explorer Link */}
                    <Tooltip content="View on Explorer" position="top">
                      <a
                        href={`https://sepolia.mantlescan.xyz/token/${LUMAROOTS_ADDRESS}?a=${cert.tokenId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                      >
                        Explorer
                      </a>
                    </Tooltip>
                    
                    {/* Tree-Nation Link */}
                    {cert.metadata?.external_url && (
                      <Tooltip content="View on Tree-Nation" position="top">
                        <a
                          href={cert.metadata.external_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                        >
                          Tree-Nation
                        </a>
                      </Tooltip>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
