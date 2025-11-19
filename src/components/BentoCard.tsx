import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BentoCardData } from '../types';
import { X, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import clsx from 'clsx';
// Wait, I didn't install react-markdown. I'll just use simple text rendering or install it later.
// For now, I'll render text with whitespace-pre-wrap.

interface BentoCardProps {
    data: BentoCardData;
    isExpanded: boolean;
    onExpand: () => void;
    onClose: () => void;
    isLoadingDetail: boolean;
}

export const BentoCard: React.FC<BentoCardProps> = ({
    data,
    isExpanded,
    onExpand,
    onClose,
    isLoadingDetail,
}) => {
    // Determine grid span based on importance
    const spanClass = {
        1: 'col-span-1 row-span-1',
        2: 'col-span-1 md:col-span-2 row-span-1',
        3: 'col-span-1 md:col-span-2 row-span-2',
    }[data.importance];

    return (
        <>
            <motion.div
                layoutId={`card-${data.id}`}
                onClick={onExpand}
                className={clsx(
                    'relative group cursor-pointer overflow-hidden rounded-3xl p-6',
                    'bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800',
                    'hover:shadow-xl hover:border-blue-500/50 transition-all duration-300',
                    spanClass
                )}
                whileHover={{ scale: 0.98 }}
            >
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="text-gray-400 dark:text-gray-600" />
                </div>

                <div className="h-full flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className={clsx(
                                "px-2 py-1 rounded-md text-xs font-medium uppercase tracking-wider",
                                data.type === 'concept' && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
                                data.type === 'finding' && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
                                data.type === 'methodology' && "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
                                data.type === 'metric' && "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
                            )}>
                                {data.type}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                            {data.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-4">
                            {data.summary}
                        </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                        <Sparkles size={12} />
                        <span>Click to explore</span>
                    </div>
                </div>
            </motion.div>

            <AnimatePresence>
                {isExpanded && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                        />
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                            <motion.div
                                layoutId={`card-${data.id}`}
                                className="w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl pointer-events-auto border border-gray-200 dark:border-neutral-800"
                            >
                                <div className="relative p-8">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onClose(); }}
                                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                                    >
                                        <X size={24} className="text-gray-500" />
                                    </button>

                                    <div className="mb-6">
                                        <span className={clsx(
                                            "px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider",
                                            data.type === 'concept' && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
                                            data.type === 'finding' && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
                                            data.type === 'methodology' && "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
                                            data.type === 'metric' && "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
                                        )}>
                                            {data.type}
                                        </span>
                                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mt-3 mb-4">
                                            {data.title}
                                        </h2>
                                        <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed border-l-4 border-blue-500 pl-4">
                                            {data.summary}
                                        </p>
                                    </div>

                                    <div className="prose dark:prose-invert max-w-none">
                                        {isLoadingDetail ? (
                                            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                                                <Loader2 size={32} className="animate-spin mb-4" />
                                                <p>Generating deep dive analysis...</p>
                                            </div>
                                        ) : (
                                            <div className="whitespace-pre-wrap leading-relaxed text-gray-700 dark:text-gray-300">
                                                {data.detailedContent || "No details available."}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};
