import { Box, Typography } from "@mui/material";
import PageShell from "@/components/ui/PageShell";
import ModeCard from "@/components/ui/ModeCard";
import { TileRow } from "@/components/game/LetterTile";
import { changedLetterIndex } from "@/lib/letter-diff";
import { display, mono, tokens } from "@/theme";

const EXAMPLE = ["cold", "cord", "card", "ward", "warm"];

function ExampleLadder() {
  return (
    <Box
      component="figure"
      sx={{
        m: 0,
        width: "100%",
        maxWidth: 560,
        borderRadius: "12px",
        border: "1px solid " + tokens.hairline,
        backgroundColor: tokens.surface,
        p: { xs: 2, sm: 2.5 },
      }}
    >
      <Box sx={{ position: "relative", mt: 1 }}>
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            left: 5,
            top: 22,
            bottom: 22,
            width: "1px",
            backgroundColor: tokens.hairlineStrong,
          }}
        />
        {EXAMPLE.map((word, i) => {
          const previous = EXAMPLE[i - 1];
          const changed = previous ? changedLetterIndex(previous, word) : -1;
          return (
            <Box
              key={word}
              sx={{
                display: "grid",
                gridTemplateColumns: "12px 1fr",
                alignItems: "center",
                gap: 1.5,
                py: 0.75,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  position: "relative",
                  zIndex: 1,
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: i === EXAMPLE.length - 1 ? tokens.accent : tokens.surface,
                  border: "1px solid",
                  borderColor: i === EXAMPLE.length - 1 ? tokens.accent : tokens.hairlineStrong,
                }}
              />
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
                <TileRow word={word} size="md" changedIndex={changed} />
                <Typography
                  component="span"
                  sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted, whiteSpace: "nowrap" }}
                >
                  {i === 0 ? "Start" : `+${i}`}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box
        component="figcaption"
        sx={{ mt: 2, pt: 1.5, borderTop: "1px solid " + tokens.hairline }}
      >
        <Typography sx={{ fontSize: 13, color: tokens.inkSecondary }}>
          Cold to warm in four moves
        </Typography>
      </Box>
    </Box>
  );
}

export default function HomePage() {
  return (
    <PageShell>
      <Box component="main" sx={{ flex: 1, py: { xs: 3, sm: 4, lg: 4 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.04fr) minmax(380px, 0.96fr)" },
            gap: { xs: 5, sm: 6, lg: 8 },
            alignItems: "center",
          }}
        >
          <Box sx={{ maxWidth: 560 }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: display,
                fontWeight: 700,
                fontSize: "2rem",
                "@media (min-width:460px)": { fontSize: "2.5rem" },
                "@media (min-width:700px)": { fontSize: "3rem" },
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
                color: tokens.ink,
              }}
            >
              Replacle
            </Typography>
            <Typography
              sx={{
                mt: 1.5,
                maxWidth: "34rem",
                fontSize: { xs: 16, sm: 17 },
                lineHeight: 1.6,
                color: tokens.inkSecondary,
              }}
            >
              A four-letter word ladder. Change one letter at a time.
            </Typography>

            <Box component="nav" aria-label="Game modes" sx={{ mt: 4, maxWidth: 480 }}>
              <Typography
                sx={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.04em", color: tokens.inkMuted, mb: 1 }}
              >
                Single player
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <ModeCard
                  title="Daily ladder"
                  description="One puzzle a day, same for everyone. Keep the streak."
                  href="/game/daily"
                />
                <ModeCard
                  title="Letter Hop"
                  description="Reach your target one letter at a time."
                  href="/game/letter-hop"
                />
              </Box>

              <Typography
                sx={{
                  fontFamily: mono,
                  fontSize: 11,
                  letterSpacing: "0.04em",
                  color: tokens.inkMuted,
                  mt: 3,
                  mb: 1,
                }}
              >
                Two players
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <ModeCard
                  title="Pass and play"
                  description="Versus mode on one device."
                  href="/game/local/join"
                />
                <ModeCard
                  title="Play remote"
                  description="Share a room code and play from anywhere."
                  href="/game/remote"
                />
              </Box>
            </Box>
          </Box>

          <ExampleLadder />
        </Box>
      </Box>

      <Box
        component="footer"
        sx={{
          mt: 6,
          py: 3,
          borderTop: "1px solid " + tokens.hairline,
        }}
      >
        <Typography sx={{ fontFamily: mono, fontSize: 11, color: tokens.inkMuted }}>
          © Replacle
        </Typography>
      </Box>
    </PageShell>
  );
}