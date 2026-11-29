import type { BaseImagesExampleProps as SharedImagesExampleProps } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/ImageMosaicPage.types";
import type { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
import type {
    BaseMosaicOrientationProps,
    BaseMosaicOriginProps,
    BaseMosaicResizingProps,
} from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.types";

type BaseImagesExampleProps = Omit<SharedImagesExampleProps, "shapeKey"> & { shapeKey: MosaicImages.SampleTargetKey };

export type ImagesExampleProps = BaseImagesExampleProps & BaseMosaicOrientationProps & BaseMosaicResizingProps;

export type RaggedExampleProps = Omit<BaseImagesExampleProps, "isDecorated"> &
    BaseMosaicOrientationProps &
    BaseMosaicOriginProps & { isReordered: boolean };

export type CollageExampleProps = Omit<BaseImagesExampleProps, "isDecorated">;
