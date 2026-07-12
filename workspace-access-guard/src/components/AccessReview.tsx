/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ComplianceReview } from "../types";
import { 
  FileCheck2, 
  CircleAlert, 
  CheckCircle2, 
  UserSquare2, 
  PenTool, 
  Calendar, 
  FileSignature, 
  BookmarkCheck,
  Check
} from "lucide-react";

interface AccessReviewProps {
  reviews: ComplianceReview[];
  onCheckItem: (reviewId: string, itemId: string, checked: boolean) => Promise<void>;
  onSignOff: (reviewId: string, reviewerName: string, notes: string) => Promise<void>;
  isLoading: boolean;
}

export default function AccessReview({
  reviews,
  onCheckItem,
  onSignOff,
  isLoading,
}: AccessReviewProps) {
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [reviewerName, setReviewerName] = useState("");
  const [signOffNotes, setSignOffNotes] = useState("");

  const pendingReviews = reviews.filter((r) => r.status === "PENDING");
  const completedReviews = reviews.filter((r) => r.status === "SIGNED_OFF");

  const handleSignOffSubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!reviewerName) return;
    await onSignOff(reviewId, reviewerName, signOffNotes);
    
    // Clear signatory form inputs
    setReviewerName("");
    setSignOffNotes("");
    setActiveReviewId(null);
  };

  return (
    <div id="compliance-reviews-section" className="grid grid-cols-1 gap-6">
      <div className="bg-[#121215] rounded-xl border border-[#1F1F23] p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg shrink-0 mt-0.5">
            <FileCheck2 className="h-6 w-6" id="reviews-header-icon" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">CISO Regulatory Access Reviews</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Provides documented compliance proof for SOC-2 (Section CC6.3), HIPAA, and ISO 27001 audits. Audit quarterly access structures and formally register sign-offs.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: ACTIVE AUDIT CHECKLISTS */}
        <div className="lg:col-span-2 space-y-4" id="review-cards-list">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider font-sans">Scheduled Active Reviews</h4>
          
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500 p-6 text-center bg-[#121215] rounded-xl border border-dashed border-[#1F1F23] italic">No active reviews scheduled.</p>
          ) : (
            reviews.map((review) => {
              const isPending = review.status === "PENDING";
              const progress = Math.round(
                (review.checklist.filter((i) => i.checked).length / review.checklist.length) * 100
              );

              return (
                <div key={review.id} className="bg-[#121215] rounded-xl border border-[#1F1F23] shadow-sm overflow-hidden animate-fadeIn">
                  
                  {/* Card head banner */}
                  <div className={`p-4 border-b flex items-center justify-between gap-4 ${
                    isPending ? "bg-[#161619]/80 border-[#1F1F23]" : "bg-emerald-500/5 border-[#1F1F23]"
                  }`}>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{review.title}</span>
                        <span className="px-1.5 py-0.5 bg-[#1F1F23] text-gray-400 border border-[#2D2D33] font-mono text-[9px] font-bold rounded uppercase">
                          {review.type.replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 font-mono mt-1.5 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-amber-500" /> Due Date: {review.dueDate}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      {isPending ? (
                        <span className="px-2.5 py-1 text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full">
                          Pending Approval ({progress}%)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1.5 shrink-0">
                          <BookmarkCheck className="h-4 w-4" /> Signed Off &amp; Sealed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Checklist targets */}
                  <div className="p-5 space-y-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest font-sans">Audit Objectives Checklist</p>
                    <div className="space-y-2">
                      {review.checklist.map((item) => (
                        <label 
                          key={item.id} 
                          htmlFor={`chk-${item.id}`}
                          className={`p-3 rounded-lg border text-xs flex items-start gap-3 transition cursor-pointer select-none ${
                            item.checked 
                              ? "bg-emerald-500/5 border-emerald-500/20 text-gray-300" 
                              : "bg-[#121215] border-[#2D2D33] text-white hover:bg-[#161619]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            id={`chk-${item.id}`}
                            disabled={!isPending || isLoading}
                            checked={item.checked}
                            onChange={async (e) => {
                              await onCheckItem(review.id, item.id, e.target.checked);
                            }}
                            className="rounded border-[#2D2D33] bg-[#121215] text-amber-500 focus:ring-amber-500 shrink-0 mt-0.5 disabled:opacity-50 cursor-pointer"
                          />
                          <div>
                            <span className={item.checked ? "line-through text-gray-500 font-medium" : "font-semibold"}>
                              {item.text}
                            </span>
                            {item.checkedBy && (
                              <span className="block text-[10px] text-gray-550 font-mono mt-1">Verified by {item.checkedBy}</span>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>

                    {/* Pending Actions Signatories triggering */}
                    {isPending && activeReviewId !== review.id && (
                      <button
                        onClick={() => setActiveReviewId(review.id)}
                        id={`btn-open-sign-${review.id}`}
                        className="mt-2 w-full py-2 bg-amber-500 hover:bg-amber-600 text-black rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition shadow cursor-pointer"
                      >
                        <PenTool className="h-4 w-4" /> Initiate E-Signature Approval
                      </button>
                    )}

                    {/* e-Signature Sign-off form */}
                    {isPending && activeReviewId === review.id && (
                      <form onSubmit={(e) => handleSignOffSubmit(e, review.id)} className="mt-4 p-4 bg-[#1A1A1E] border border-amber-500/20 rounded-lg animate-slideDown shadow-sm" id={`form-sign-${review.id}`}>
                        <div className="flex items-center gap-1.5 mb-3 text-xs font-bold text-amber-400">
                          <FileSignature className="h-4 w-4" /> Legal Attribution Non-Repudiation Sign-off
                        </div>
                        
                        <div className="space-y-3 font-sans">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1" htmlFor="input-signatory-name">
                              Reviewer Name (as legally written)
                            </label>
                            <input
                              type="text"
                              required
                              id="input-signatory-name"
                              value={reviewerName}
                              onChange={(e) => setReviewerName(e.target.value)}
                              placeholder="Sarah Jenkins"
                              className="w-full text-xs p-2.5 bg-[#121215] border border-[#2D2D33] text-white rounded outline-none focus:border-amber-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1" htmlFor="input-signatory-notes">
                              Compliance Audit Executive Notes
                            </label>
                            <textarea
                              rows={2}
                              id="input-signatory-notes"
                              value={signOffNotes}
                              onChange={(e) => setSignOffNotes(e.target.value)}
                              placeholder="Verified Superadmins are active. Marcus Zhao departing credentials are deactivated."
                              className="w-full text-xs p-2.5 bg-[#121215] border border-[#2D2D33] text-white rounded outline-none focus:border-amber-500"
                            />
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="submit"
                              id="btn-execute-sign-off"
                              className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs rounded transition flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <BookmarkCheck className="h-4 w-4 text-black" /> Execute Sign-off
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerName("");
                                setSignOffNotes("");
                                setActiveReviewId(null);
                              }}
                              className="px-3 py-2 border border-[#2D2D33] text-gray-400 hover:bg-[#121215] text-xs rounded cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    {/* Logged signed metadata info */}
                    {!isPending && (
                      <div className="mt-4 p-4 bg-emerald-500/5 text-emerald-100 rounded-lg border border-emerald-500/10 flex flex-col sm:flex-row justify-between gap-4 text-xs">
                        <div className="space-y-1.5">
                          <span className="font-extrabold uppercase text-[10px] tracking-wide text-emerald-400 block">Review Sealed Testimony</span>
                          <p className="font-sans text-white">Logged e-Signature: <strong className="font-bold">{review.reviewer}</strong> (<code className="text-emerald-400 font-mono text-[10px]">{review.signedBy}</code>)</p>
                          <p className="opacity-95 italic text-gray-400 font-sans">"{review.notes}"</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-extrabold uppercase text-[10px] tracking-wide text-emerald-400 block">Audit Seal Timestamp</span>
                          <span className="font-mono text-[10px] block font-semibold text-emerald-450 mt-0.5">{review.signedAt ? new Date(review.signedAt).toLocaleString() : ""}</span>
                          <span className="inline-block mt-2 font-mono text-[9px] bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded text-emerald-400 uppercase font-bold">
                            HASHSIG // SHA-256 SECURED
                          </span>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* RIGHT COLUMN: REVIEWS CHRONOLOGY/ANALYTICS */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider font-sans">Compliance Ledger Statistics</h4>
          
          <div className="p-4 bg-[#121215] border border-[#1F1F23] rounded-xl shadow-sm text-xs text-gray-400 font-semibold font-sans">
            <span className="text-[10px] font-bold text-gray-500 uppercase block mb-3 font-sans">Audit Trails Sealed</span>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#1F1F23] pb-2">
                <span>Completed Reviews</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">{completedReviews.length}</span>
              </div>
              <div className="flex items-center justify-between border-b border-[#1F1F23] pb-2">
                <span>Pending Reviews</span>
                <span className="font-mono font-bold text-amber-500 text-sm">{pendingReviews.length}</span>
              </div>
              <div className="flex items-center justify-between pb-1">
                <span>Compliance Score</span>
                <span className="font-mono font-bold text-white text-sm">
                  {reviews.length > 0 
                    ? `${Math.round((completedReviews.length / reviews.length) * 100)}%` 
                    : "100%"
                  }
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl shadow-sm text-xs text-amber-200/90 leading-relaxed font-semibold">
            <span className="text-[10px] font-bold text-amber-500/70 uppercase block mb-1 tracking-widest font-sans">Compliance Standards Target</span>
            <p className="font-sans">
              The Workspace Access Guard satisfies continuous audit control requirements. Signed-off review checklogs are archived dynamically into local non-volatile data streams, creating immediate proof of due diligence during SOC-2 audits.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
