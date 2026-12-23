import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ASSETS_DIR = path.resolve(process.cwd(), "public/assets");
const VARIANTS_DIR = path.join(ASSETS_DIR, "variants");
const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const VARIANTS = {
    web: 1600,
    mobile: 800,
    listing: 400,
};

async function collectImageFiles(directory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            if (fullPath === VARIANTS_DIR) {
                continue;
            }
            files.push(...(await collectImageFiles(fullPath)));
            continue;
        }

        const extension = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_EXTENSIONS.has(extension)) {
            files.push(fullPath);
        }
    }

    return files;
}

function withVariantOutputPath(source, variantName) {
    const relativePath = path.relative(ASSETS_DIR, source);
    return path.join(VARIANTS_DIR, variantName, relativePath);
}

function applyFormatOptions(pipeline, extension) {
    if (extension === ".jpg" || extension === ".jpeg") {
        return pipeline.jpeg({ quality: 82, mozjpeg: true });
    }

    if (extension === ".png") {
        return pipeline.png({ compressionLevel: 9, quality: 82 });
    }

    if (extension === ".webp") {
        return pipeline.webp({ quality: 82 });
    }

    if (extension === ".avif") {
        return pipeline.avif({ quality: 52 });
    }

    return pipeline;
}

async function resizeToVariant(source, variantName, maxWidth) {
    const extension = path.extname(source).toLowerCase();
    const output = withVariantOutputPath(source, variantName);
    await fs.mkdir(path.dirname(output), { recursive: true });

    let pipeline = sharp(source).rotate();
    pipeline = pipeline.resize({
        width: maxWidth,
        height: maxWidth,
        fit: "inside",
        withoutEnlargement: true,
    });

    pipeline = applyFormatOptions(pipeline, extension);
    await pipeline.toFile(output);
}

async function main() {
    const imageFiles = await collectImageFiles(ASSETS_DIR);
    let generatedCount = 0;

    for (const imageFile of imageFiles) {
        for (const [variantName, maxWidth] of Object.entries(VARIANTS)) {
            await resizeToVariant(imageFile, variantName, maxWidth);
            generatedCount += 1;
        }
    }

    console.log(
        `Image variants generated: ${generatedCount} files (${imageFiles.length} source images).`
    );
    console.log(`Output directory: ${VARIANTS_DIR}`);
}

main().catch((error) => {
    console.error("Failed to generate image variants.");
    console.error(error);
    process.exit(1);
});
