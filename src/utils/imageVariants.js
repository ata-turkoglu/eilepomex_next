export const IMAGE_VARIANT_WIDTHS = Object.freeze({
    web: 1600,
    mobile: 800,
    listing: 400,
});

const ASSETS_PREFIX = "/assets";
const VARIANT_ROOT = `${ASSETS_PREFIX}/variants`;

export function getImageVariantPath(source, variant = "web") {
    if (!source || typeof source !== "string") {
        return source;
    }

    if (!source.startsWith(ASSETS_PREFIX) || source.startsWith(VARIANT_ROOT)) {
        return source;
    }

    const safeVariant = IMAGE_VARIANT_WIDTHS[variant] ? variant : "web";
    return `${VARIANT_ROOT}/${safeVariant}${source.slice(ASSETS_PREFIX.length)}`;
}

export function getImageSrcSet(source, variants = ["mobile", "web"]) {
    if (!source || typeof source !== "string") {
        return "";
    }

    const list = Array.from(new Set(variants)).filter(
        (variant) => IMAGE_VARIANT_WIDTHS[variant]
    );

    return list
        .map(
            (variant) =>
                `${getImageVariantPath(source, variant)} ${IMAGE_VARIANT_WIDTHS[variant]}w`
        )
        .join(", ");
}
