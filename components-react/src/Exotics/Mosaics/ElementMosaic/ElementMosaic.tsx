import { Mosaic } from "../../../Primitives/Mosaic/Mosaic";
import type { ElementMosaicProps } from "../../../Primitives/Mosaic/Mosaic.types";

export const ElementMosaic = <T,>(props: ElementMosaicProps<T>) => <Mosaic {...props} />;
