import { Card, CardMedia, CardContent, Typography, Box, Chip } from "@mui/material";

type Props = {
  name: string;
  thumbnail?: string;
  productCount?: number;
  onClick: () => void;
};

const CategoryCard = ({ name, thumbnail, productCount, onClick }: Props) => {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: "100%",
        cursor: "pointer",
        borderRadius: 3,
        overflow: "hidden",
        transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: 2,
        position: "relative",
        "&:hover": {
          transform: "translateY(-8px) scale(1.02)",
          boxShadow: 12,
          "& .category-image": {
            transform: "scale(1.1)",
          },
          "& .category-overlay": {
            opacity: 0.4,
          },
        },
      }}
    >
      {/* Image section */}
      <Box
        sx={{
          height: 180,
          position: "relative",
          overflow: "hidden",
          bgcolor: "background.default",
        }}
      >
        {thumbnail ? (
          <CardMedia
            component="img"
            image={thumbnail}
            alt={name}
            className="category-image"
            sx={{
              height: "100%",
              width: "100%",
              objectFit: "contain",
              p: 2,
              transition: "transform 0.4s ease",
            }}
          />
        ) : (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "linear-gradient(135deg, #ff990030 0%, #ff660020 100%)",
            }}
          >
            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                color: "primary.main",
                opacity: 0.6,
              }}
            >
              {name.charAt(0).toUpperCase()}
            </Typography>
          </Box>
        )}

        {/* Hover overlay */}
        <Box
          className="category-overlay"
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.6) 100%)",
            opacity: 0,
            transition: "opacity 0.35s ease",
          }}
        />

        {/* Product count badge */}
        {productCount !== undefined && productCount > 0 && (
          <Chip
            label={`${productCount} items`}
            size="small"
            sx={{
              position: "absolute",
              top: 10,
              right: 10,
              bgcolor: "rgba(0,0,0,0.6)",
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.7rem",
              height: 24,
              backdropFilter: "blur(4px)",
            }}
          />
        )}
      </Box>

      {/* Category name */}
      <CardContent
        sx={{
          py: 1.5,
          px: 2,
          textAlign: "center",
        }}
      >
        <Typography
          variant="subtitle1"
          fontWeight={700}
          sx={{
            textTransform: "capitalize",
            color: "text.primary",
            letterSpacing: 0.3,
          }}
        >
          {name}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default CategoryCard;
