import React, { useLayoutEffect, useState } from "react";
import { getImageVariantPath } from "@/utils/imageVariants";
import "./productCard.scss";

function ProductCard({ image, text, onClick, rowList }) {
    const [isSafari, setIsSafari] = useState(false);
    const listingImage = getImageVariantPath(image, "listing");

    useLayoutEffect(() => {
        setIsSafari(!!window.safari);
    }, []);

    return (
        <div
            className={rowList ? "productRowCard" : "productCard"}
            onClick={onClick}
        >
            <div
                className={
                    rowList
                        ? "productRowCard-imgContainer"
                        : "productCard-imgContainer"
                }
            >
                <img
                    src={listingImage}
                    loading="lazy"
                    alt={text}
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = image;
                    }}
                />
            </div>
            <div
                className={
                    rowList
                        ? "productRowCard-textContainer"
                        : "productCard-textContainer"
                }
            >
                <p style={{ fontWeight: isSafari && "400" }}>{text}</p>
            </div>
        </div>
    );
}

export default ProductCard;
