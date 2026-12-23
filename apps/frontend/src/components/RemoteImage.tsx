import Image, { type ImageProps } from "next/image";
import { isOptimizable } from "#/lib/imageHosts";

/** next/image for images whose URL comes from content or users: hosts outside IMAGE_HOSTS skip our image optimizer. */
export default function RemoteImage(props: ImageProps) {
    return <Image {...props} unoptimized={props.unoptimized ?? (typeof props.src === "string" && !isOptimizable(props.src))} />;
}
