import type { AccessorValues } from "@thewaver/ss-components-solid";
import type { BaseImagesExampleValues as SharedImagesExampleValues } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/ImageMosaicPage.types";
import type { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
import type {
    BaseMosaicOrientationValues,
    BaseMosaicOriginValues,
    BaseMosaicResizingValues,
} from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.types";

type BaseImagesExampleValues = Omit<SharedImagesExampleValues, "shapeKey"> & { shapeKey: MosaicImages.SampleTargetKey };

export type ImagesExampleProps = AccessorValues<
    BaseImagesExampleValues & BaseMosaicOrientationValues & BaseMosaicResizingValues
>;

export type RaggedExampleProps = AccessorValues<
    Omit<BaseImagesExampleValues, "isDecorated"> &
        BaseMosaicOrientationValues &
        BaseMosaicOriginValues & { isReordered: boolean }
>;

export type CollageExampleProps = AccessorValues<Omit<BaseImagesExampleValues, "isDecorated">>;
