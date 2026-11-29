import asyncio
import edge_tts
import os

SCRIPT_TEXT = """Every day across Reddit, millions of people tell each other to "Go touch grass." But what if a Reddit post actually gave you a reason to do it? Meet Touch Grass GO — Pokémon GO meets DelugeRPG for plants, running natively inside Reddit using Devvit Web.

Inspired by classic DelugeRPG, Redditors navigate an eight by eight retro biome grid with keyboard arrow keys or the on-screen D-Pad. Stepping into rustling tall grass triggers wild encounters. Today, we stumbled upon a rare Mirage variant Monstera Deliciosa! You can even WonderTrade duplicate seeds with other Redditors directly in the portal.

Entering the encounter stage, we flick our Seed Capsule with authentic parabolic physics. Notice the shrinking target ring — time it right for an Excellent toss! Three tense wobbles... procedural Web Audio fanfare... and CAUGHT! The holographic card sparkles with dynamic perspective glare.

Now for the real magic: the Live WebRTC Camera Scanner. Pointing your device at a real leaf initiates a seven-step taxonomic confidence ladder from Kingdom down to Species, backed by agricultural diagnostics ported directly from our open-source touch-grass-garden project.

Discovered plants enter "My Garden". Each plant features Tamagotchi-style health states — Thriving, Thirsty, or Drooping. Redditors water their crops before the timer expires, advance growth milestones from Seed to Harvest, and attach daily photo check-ins.

Finally, everything connects back to Reddit. Drop your daily water token into the communal Greenhouse towards the five hundred drop Snoo Blossom, and publish your Wordle-style spoiler-free journey grid directly into the subreddit thread.

Touch Grass GO: built with Devvit Web, React 19, Hono, and Redis. It's time to play, grow, and go touch grass!"""

VOICE = "en-US-ChristopherNeural"
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "demo", "voiceover.mp3")

async def main():
    print(f"Generating voiceover using {VOICE}...")
    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, rate="+3%")
    await communicate.save(OUTPUT_FILE)
    print(f"Voiceover successfully generated at: {OUTPUT_FILE}")
    size = os.path.getsize(OUTPUT_FILE)
    print(f"File size: {size} bytes ({size / 1024:.1f} KB)")

if __name__ == "__main__":
    asyncio.run(main())
