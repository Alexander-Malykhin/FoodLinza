import type { ReactElement } from 'react';

import { Sparkle } from 'lucide-react';

const PHRASES = ['Сохраняйте вкусное', 'Готовьте любимое', 'Живите в своём ритме'];

export function Marquee(): ReactElement {
    return (
        <div className="landing-strip bg-brand text-caption font-bold text-on-brand uppercase tablet:text-body tablet:font-bold">
            <span className="sr-only">{PHRASES.join(' · ')}</span>
            <div className="marquee-track" aria-hidden="true">
                {[0, 1, 2, 3].map((copy) => (
                    <div key={copy} className="flex items-center">
                        {PHRASES.map((text) => (
                            <span className="flex items-center" key={text}>
                                {text}
                                <Sparkle size={18} className="mx-7 tablet:mx-12" />
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
