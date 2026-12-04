import asyncio
import os
import edge_tts

SCRIPT_TEXT = """Every day on Reddit, millions of comments tell someone to go touch grass. So we turned that meme into Touch Grass GO — a real-world botanical expedition RPG running natively inside a Reddit post.

Built by porting our open-source touch-grass-garden engine into Devvit Web, your live neighborhood opens as a dark tactical radar map. Walk outdoors in real life to paint glowing flower trails, hatch five-hundred-meter spores, and sync with live local weather.

Step within fifty meters of a wild plant, lock it in the AR reticle, and flick a Seed Capsule with parabolic physics and mobile haptics to snap a geotagged capture.

Back inside Reddit, crack today's seeded silhouette puzzle, nurture Tamagotchi plants with generative PlantWave audio, cross-breed rare hybrids using weather-mutated Punnett Squares, and drop Wordle-style grids into the comments to bloom your subreddit's communal tree.

Touch Grass GO: stop scrolling, and go touch grass."""

VOICE = "en-US-AndrewNeural"
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "demo", "voiceover.mp3")


async def main():
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    print(f"Generating warm & confident voiceover using {VOICE}...")
    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, rate="+4%")
    await communicate.save(OUTPUT_FILE)
    size = os.path.getsize(OUTPUT_FILE)
    print(f"Voiceover generated: {OUTPUT_FILE} ({size / 1024:.1f} KB)")


if __name__ == "__main__":
    asyncio.run(main())
