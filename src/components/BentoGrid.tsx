import React from 'react';
import { BentoCard } from './BentoCard';
import type { BentoCardData } from '../types';
import { motion } from 'framer-motion';

interface BentoGridProps {
    cards: BentoCardData[];
    expandedCardId: string | null;
    onExpand: (id: string) => void;
    onClose: () => void;
    loadingCardId: string | null;
}

export const BentoGrid: React.FC<BentoGridProps> = ({
    cards,
    expandedCardId,
    onExpand,
    onClose,
    loadingCardId,
}) => {
    return (
        <div className="w-full max-w-7xl mx-auto p-4 pb-20">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-4 auto-rows-[minmax(180px,auto)] gap-4"
            >
                {cards.map((card) => (
                    <BentoCard
                        key={card.id}
                        data={card}
                        isExpanded={expandedCardId === card.id}
                        onExpand={() => onExpand(card.id)}
                        onClose={onClose}
                        isLoadingDetail={loadingCardId === card.id}
                    />
                ))}
            </motion.div>
        </div>
    );
};
