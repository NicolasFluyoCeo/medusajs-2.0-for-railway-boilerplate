import { Container, clx } from "@medusajs/ui"
import Image from "next/image"
import React from "react"

import PlaceholderImage from "@modules/common/icons/placeholder-image"

type ThumbnailProps = {
  thumbnail?: string | null
  // TODO: Fix image typings
  images?: any[] | null
  size?: "small" | "medium" | "large" | "full" | "square"
  isFeatured?: boolean
  className?: string
  "data-testid"?: string
}

const Thumbnail: React.FC<ThumbnailProps> = ({
  thumbnail,
  images,
  size = "small",
  isFeatured,
  className,
  "data-testid": dataTestid,
}) => {
  const initialImage = thumbnail || images?.[0]?.url

  return (
    <Container
      className={clx(
        "relative w-full overflow-hidden p-4 bg-ui-bg-subtle shadow-elevation-card-rest rounded-large group-hover:shadow-elevation-card-hover transition-shadow ease-in-out duration-150",
        className,
        {
          "aspect-[11/14]": isFeatured,
          "aspect-[9/16]": !isFeatured && size !== "square",
          "aspect-[1/1]": size === "square",
          "w-[180px]": size === "small",
          "w-[290px]": size === "medium",
          "w-[440px]": size === "large",
          "w-full": size === "full",
        }
      )}
      data-testid={dataTestid}
    >
      <ImageOrPlaceholder
        image={initialImage}
        size={size}
        isFeatured={isFeatured}
      />
    </Container>
  )
}

// Rendered widths, so the browser downloads an image no larger than needed.
// Grid breakpoints: small = 1024px, medium = 1280px (Medusa UI preset).
const SIZES: Record<NonNullable<ThumbnailProps["size"]>, string> = {
  small: "180px",
  medium: "290px",
  large: "440px",
  square: "96px",
  // Product grids: 2 columns, 3 from `small`, 4 from `medium`
  full: "(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 360px",
}
// Featured row on the home page: always 3 columns
const FEATURED_SIZES = "(max-width: 1440px) 33vw, 480px"

const ImageOrPlaceholder = ({
  image,
  size = "small",
  isFeatured,
}: Pick<ThumbnailProps, "size" | "isFeatured"> & { image?: string }) => {
  return image ? (
    <Image
      src={image}
      alt="Thumbnail"
      className="absolute inset-0 object-cover object-center"
      draggable={false}
      quality={50}
      sizes={isFeatured ? FEATURED_SIZES : SIZES[size]}
      fill
    />
  ) : (
    <div className="w-full h-full absolute inset-0 flex items-center justify-center">
      <PlaceholderImage size={size === "small" ? 16 : 24} />
    </div>
  )
}

export default Thumbnail
