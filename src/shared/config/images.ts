import oatsSmall from '@shared/assets/images/oats-480.webp';
import oats from '@shared/assets/images/oats-full.webp';
import pastaSmall from '@shared/assets/images/pasta-480.webp';
import pasta from '@shared/assets/images/pasta-840.webp';
import pastaLarge from '@shared/assets/images/pasta-1480.webp';
import salmonSmall from '@shared/assets/images/salmon-480.webp';
import salmon from '@shared/assets/images/salmon-full.webp';
import toastSmall from '@shared/assets/images/toast-480.webp';
import toast from '@shared/assets/images/toast-full.webp';

export const IMAGES = { pasta, toast, salmon, oats };
export type DishImage = keyof typeof IMAGES;
export const IMAGE_SETS: Record<DishImage, string> = {
    pasta: pastaSmall + ' 480w, ' + pasta + ' 840w, ' + pastaLarge + ' 1480w',
    salmon: salmonSmall + ' 480w, ' + salmon + ' 795w',
    toast: toastSmall + ' 480w, ' + toast + ' 742w',
    oats: oatsSmall + ' 480w, ' + oats + ' 795w',
};
