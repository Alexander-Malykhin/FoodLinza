import type { ReactElement } from 'react';

import { Sequence } from '@shared/ui/motion';

import { Discover } from './Discover';
import { Faq } from './Faq';
import { Hero } from './Hero';
import { Pricing } from './Pricing';

export function HomePage(): ReactElement {
    return (
        <>
            <title>FoodLinza — от фото до первого кусочка</title>
            <div className="mx-auto max-w-310">
                <Hero />
                <div className="grid gap-20 pt-16 tablet:gap-30 tablet:pt-24">
                    <Discover />
                </div>
                <Pricing />
                <Sequence block>
                    <Faq />
                </Sequence>
            </div>
        </>
    );
}
