import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Sparkles, Send, Eye, Star, Share2, 
  CreditCard, Check, ShieldCheck, FileCode, Tag
} from 'lucide-react';
import { Product } from '../types';

interface ShopMarketplaceProps {
  products: Product[];
  balance: number;
  onShareToChat: (product: Product) => void;
  onShareToAI: (product: Product) => void;
  onPurchase: (product: Product) => void;
  onAddLog: (message: string, source: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function ShopMarketplace({ 
  products, 
  balance, 
  onShareToChat, 
  onShareToAI, 
  onPurchase,
  onAddLog 
}: ShopMarketplaceProps) {
  const [purchasedId, setPurchasedId] = useState<string | null>(null);
  const [showSeoPanel, setShowSeoPanel] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [activeDiscount, setActiveDiscount] = useState<number>(0); // percent discount

  const handleCheckout = (prod: Product) => {
    // Check balance
    const finalPrice = Math.round(prod.price * (1 - activeDiscount / 100));
    if (balance < finalPrice) {
      onAddLog(`Insufficient credits to acquire: ${prod.title}. Missing ${finalPrice - balance} credits.`, 'Marketplace', 'critical');
      return;
    }

    setPurchasedId(prod.id);
    onPurchase(prod); // Executes Optimistic UI immediately!

    setTimeout(() => {
      setPurchasedId(null);
    }, 2500);
  };

  const applyDiscount = () => {
    const code = discountCode.trim().toUpperCase();
    if (code === 'AOTO_AI_50' || code === 'AOTO_DISCOUNT') {
      setActiveDiscount(50);
      onAddLog('Discount code "AOTO_AI_50" applied: 50% discount registered across marketplace items!', 'Marketplace', 'success');
    } else {
      onAddLog('Invalid or expired voucher code entered.', 'Marketplace', 'warning');
    }
    setDiscountCode('');
  };

  return (
    <div className="flex flex-col h-full bg-[#0B0F19] border border-[#1F2937] rounded-xl overflow-hidden shadow-2xl" id="marketplace-wrapper">
      
      {/* Schema.org JSON-LD Script Injection */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemPage",
          "name": "AOTO Integrated Social Marketplace",
          "description": "Federated social marketplace directly integrated with WebRTC stream feeds and persistent chat thread metrics.",
          "offers": products.map(p => ({
            "@type": "Offer",
            "name": p.title,
            "price": p.price,
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock"
          }))
        })}
      </script>

      {/* Top Header */}
      <div className="p-4 border-b border-[#1F2937] bg-slate-950/40 flex items-center justify-between" id="shop-header">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShoppingBag className="w-5 h-5 text-[#00F2FE]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#10B981] rounded-full border-2 border-[#0B0F19] animate-pulse"></span>
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#00F2FE] tracking-[0.2em] uppercase font-sans">Integrated Marketplace</h2>
            <p className="text-[10px] text-slate-500 font-mono">shop.aoto.app</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* SEO Button */}
          <button 
            onClick={() => setShowSeoPanel(!showSeoPanel)}
            className={`p-1.5 px-3 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 ${
              showSeoPanel ? 'bg-[#00F2FE]/10 text-[#00F2FE] border border-[#00F2FE]/20' : 'text-slate-400 hover:text-white bg-slate-800/40 border border-transparent'
            }`}
            id="btn-seo-shop"
          >
            <FileCode className="w-3.5 h-3.5" />
            Structured Schema
          </button>

          {/* Current balance display */}
          <div className="bg-slate-950 border border-[#1F2937] p-1 px-3 rounded-lg font-mono text-xs flex flex-col items-end" id="user-balance-box">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Credits</span>
            <span className="text-[#10B981] font-bold font-mono">${balance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* SEO Strategy HUD Overlay */}
      <AnimatePresence>
        {showSeoPanel && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-x-4 top-4 bottom-16 z-20 bg-slate-950 border border-[#1F2937] rounded-lg p-4 font-mono text-xs overflow-y-auto shadow-2xl backdrop-blur-md"
            id="seo-shop-overlay"
          >
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-2 mb-3">
              <span className="text-[#00B4D8] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#00F2FE]" />
                Aggressive Crawl JSON-LD Struct
              </span>
              <button 
                onClick={() => setShowSeoPanel(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-slate-300 mb-3 leading-relaxed">
              Every card below compiles Schema.org <code className="text-[#00F2FE]">Product</code> and <code className="text-[#00F2FE]">AggregateRating</code> tokens dynamically into the HTML body. This forces spiders (Googlebot, Bingbot) to rank listings directly with rich snippet stars natively.
            </p>

            <div className="space-y-3">
              <div>
                <span className="text-[#00B4D8]">Generated Crawl Schema Example (AOTO Viper Link)</span>
                <pre className="bg-slate-950 p-2.5 rounded border border-[#1F2937] mt-1 text-[10px] text-emerald-400 overflow-x-auto">
{`{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "AOTO Cyber-Viper Neural Link",
  "image": "https://aoto.app/assets/neural_link.png",
  "description": "Direct-to-brain high-bandwidth neural interface.",
  "brand": {
    "@type": "Brand",
    "name": "AOTO"
  },
  "offers": {
    "@type": "Offer",
    "priceCurrency": "USD",
    "price": "1299.00",
    "itemCondition": "https://schema.org/NewCondition",
    "availability": "https://schema.org/InStock"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "bestRating": "5",
    "worstRating": "1",
    "ratingCount": "142"
  }
}`}
                </pre>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product list carousel/grid */}
      <div className="flex-1 p-4 overflow-y-auto" id="shop-products-container">
        
        {/* Active voucher discount bar */}
        <div className="mb-4 bg-slate-950 border border-[#1F2937] rounded-lg p-2.5 flex items-center justify-between" id="voucher-dock">
          <div className="flex items-center gap-2 text-slate-300 text-xs">
            <Tag className="w-4 h-4 text-[#00B4D8]" />
            <span>Voucher active: <strong className="text-emerald-400 font-mono">{activeDiscount > 0 ? `${activeDiscount}% OFF` : 'NONE'}</strong></span>
          </div>

          <div className="flex items-center gap-1.5">
            <input 
              type="text" 
              placeholder="Promo code..."
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="bg-black border border-[#1F2937] rounded px-2 py-1 text-[11px] font-mono text-white focus:outline-none focus:border-[#00F2FE]"
              id="promo-input"
            />
            <button 
              onClick={applyDiscount}
              className="px-2.5 py-1 bg-[#1F2937] hover:bg-[#1F2937]/75 text-xs font-mono text-[#00F2FE] rounded transition-colors"
              id="btn-apply-promo"
            >
              Apply
            </button>
          </div>
        </div>

        {/* Product Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="products-grid">
          {products.map((prod) => {
            const finalPrice = Math.round(prod.price * (1 - activeDiscount / 100));
            return (
              <div 
                key={prod.id}
                className="bg-slate-950/40 border border-[#1F2937] rounded-xl p-4 flex flex-col justify-between hover:border-[#00F2FE]/40 hover:bg-[#070A11] transition-all shadow-lg"
                id={`product-card-${prod.id}`}
              >
                <div>
                  {/* Decorative Asset Box */}
                  <div className="w-full h-24 rounded-lg bg-[#00F2FE]/5 border border-[#00F2FE]/10 flex items-center justify-center mb-3 text-white text-3xl font-bold font-mono">
                    {prod.image === 'neural_link' && '🔗'}
                    {prod.image === 'audio_deck' && '🔊'}
                    {prod.image === 'ui_bundle' && '⚡'}
                    {prod.image === 'dev_kit' && '💻'}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-white tracking-wider truncate uppercase">{prod.title}</h3>
                    {prod.isPopular && (
                      <span className="bg-[#00F2FE]/15 text-[#00F2FE] text-[8px] font-bold px-1.5 py-0.5 rounded border border-[#00F2FE]/20 uppercase font-mono flex-shrink-0">
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 mt-1 leading-normal text-left line-clamp-2 h-8">
                    {prod.description}
                  </p>

                  <div className="flex items-center gap-1.5 mt-2 text-[10px] font-mono">
                    <div className="flex items-center text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="font-bold ml-0.5">{prod.rating}</span>
                    </div>
                    <span className="text-slate-600">({prod.reviewsCount} verified reviews)</span>
                  </div>
                </div>

                {/* Pricing and Action row */}
                <div className="mt-4 border-t border-[#1F2937] pt-3">
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="text-slate-500 text-[10px] uppercase font-mono">Total Premium</span>
                    <div className="flex items-center gap-1.5">
                      {activeDiscount > 0 && (
                        <span className="text-slate-500 text-[11px] line-through font-mono">${prod.price}</span>
                      )}
                      <span className="text-sm font-mono font-bold text-emerald-400">${finalPrice}</span>
                    </div>
                  </div>

                  {/* Share & Purchase action group */}
                  <div className="grid grid-cols-3 gap-1.5">
                    
                    {/* Share to Chat */}
                    <button
                      onClick={() => {
                        onShareToChat(prod);
                        onAddLog(`Deep-linked ${prod.title} directly into current Chat pipeline.`, 'Marketplace', 'info');
                      }}
                      className="p-1.5 rounded-lg bg-slate-950 border border-[#1F2937] hover:border-[#00F2FE]/40 text-slate-400 hover:text-[#00F2FE] transition-colors flex flex-col items-center justify-center text-[9px] font-mono"
                      title="Post into Chat Channel"
                      id={`share-chat-${prod.id}`}
                    >
                      <Share2 className="w-3.5 h-3.5 mb-0.5" />
                      <span>Chat</span>
                    </button>

                    {/* Share with AI */}
                    <button
                      onClick={() => {
                        onShareToAI(prod);
                        onAddLog(`Dispatched metadata of ${prod.title} to AI Context Stream.`, 'Marketplace', 'info');
                      }}
                      className="p-1.5 rounded-lg bg-slate-950 border border-[#1F2937] hover:border-[#00B4D8]/50 text-slate-400 hover:text-[#00B4D8] transition-colors flex flex-col items-center justify-center text-[9px] font-mono"
                      title="Post into AI context queue"
                      id={`share-ai-${prod.id}`}
                    >
                      <Send className="w-3.5 h-3.5 mb-0.5" />
                      <span>AI Core</span>
                    </button>

                    {/* Optimistic Buy */}
                    <button
                      onClick={() => handleCheckout(prod)}
                      disabled={purchasedId === prod.id}
                      className={`rounded-lg transition-all flex flex-col items-center justify-center font-bold text-[10px] tracking-wider uppercase col-span-1 p-1.5 ${
                        purchasedId === prod.id
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-gradient-to-r from-[#00F2FE] to-[#00B4D8] hover:shadow-md hover:shadow-[#00F2FE]/15 text-slate-950'
                      }`}
                      id={`buy-${prod.id}`}
                    >
                      {purchasedId === prod.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 mb-0.5" />
                          <span>Acquired</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5 mb-0.5" />
                          <span>Buy</span>
                        </>
                      )}
                    </button>

                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
