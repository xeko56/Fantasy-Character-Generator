/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Sparkles, Wand2, BookOpen, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { generateCharacter, generateCharacterPortrait, generateBackstory, CharacterData } from "./lib/gemini";
import CharacterCard from "./components/CharacterCard";

interface SavedCharacter {
  data: CharacterData;
  imageUrl: string | null;
  savedAt: number;
}

export default function App() {
  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [backstory, setBackstory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isBackstoryLoading, setIsBackstoryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedDeck, setSavedDeck] = useState<SavedCharacter[]>([]);
  const [view, setView] = useState<"summon" | "deck">("summon");

  // Load deck from local storage if needed
  useEffect(() => {
    const saved = localStorage.getItem("fantasy_deck");
    if (saved) {
      try {
        setSavedDeck(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load deck", e);
      }
    }
  }, []);

  const saveDeckToStorage = (deck: SavedCharacter[]) => {
    localStorage.setItem("fantasy_deck", JSON.stringify(deck));
  };

  const handleSummon = async () => {
    setIsLoading(true);
    setImageUrl(null);
    setBackstory(null);
    setError(null);
    try {
      const data = await generateCharacter();
      setCharacter(data);
      await handleGeneratePortrait(data, "fantasy");
    } catch (err) {
      console.error(err);
      setError("The summoning circle was interrupted. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePortrait = async (charData: CharacterData, style: "fantasy" | "cartoon") => {
    setIsImageLoading(true);
    try {
      const url = await generateCharacterPortrait(charData, style);
      setImageUrl(url);
    } catch (imgErr) {
      console.error("Image generation failed:", imgErr);
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleGenerateBackstory = async (charData: CharacterData) => {
    setIsBackstoryLoading(true);
    try {
      const story = await generateBackstory(charData);
      setBackstory(story);
    } catch (err) {
      console.error("Backstory generation failed:", err);
    } finally {
      setIsBackstoryLoading(false);
    }
  };

  const handleSaveToDeck = (charData: CharacterData, imgUrl: string | null) => {
    if (savedDeck.some(item => item.data.name === charData.name)) {
      // Remove if already saved
      const newDeck = savedDeck.filter(item => item.data.name !== charData.name);
      setSavedDeck(newDeck);
      saveDeckToStorage(newDeck);
    } else {
      const newDeck = [...savedDeck, { data: charData, imageUrl: imgUrl, savedAt: Date.now() }];
      setSavedDeck(newDeck);
      saveDeckToStorage(newDeck);
    }
  };

  const removeFromDeck = (name: string) => {
    const newDeck = savedDeck.filter(item => item.data.name !== name);
    setSavedDeck(newDeck);
    saveDeckToStorage(newDeck);
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center p-6 overflow-x-hidden workbench-gradient">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-alchemy-gold/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-alchemy-gold/5 blur-[120px]" />
      </div>

      {/* Navigation Tabs */}
      <nav className="z-20 mb-8 flex gap-4 bg-alchemy-stone/10 p-1 rounded-sm border border-alchemy-gold/20 backdrop-blur-md">
        <button
          onClick={() => setView("summon")}
          className={`flex items-center gap-2 px-6 py-2 rounded-sm font-serif uppercase tracking-widest text-sm transition-all ${view === "summon" ? "bg-alchemy-gold text-white shadow-lg" : "text-alchemy-gold hover:bg-alchemy-gold/10"}`}
        >
          <Wand2 size={16} />
          Summon
        </button>
        <button
          onClick={() => setView("deck")}
          className={`flex items-center gap-2 px-6 py-2 rounded-sm font-serif uppercase tracking-widest text-sm transition-all relative ${view === "deck" ? "bg-alchemy-gold text-white shadow-lg" : "text-alchemy-gold hover:bg-alchemy-gold/10"}`}
        >
          <BookOpen size={16} />
          My Deck
          {savedDeck.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] text-white">
              {savedDeck.length}
            </span>
          )}
        </button>
      </nav>

      <main className="z-10 w-full max-w-4xl flex flex-col items-center space-y-12 pb-20">
        <AnimatePresence mode="wait">
          {view === "summon" ? (
            <motion.div
              key="summon-view"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full flex flex-col items-center space-y-12"
            >
              {/* Header */}
              <header className="text-center space-y-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-alchemy-gold/10 border border-alchemy-gold/20 text-alchemy-gold text-sm font-semibold tracking-wide uppercase"
                >
                  <Sparkles size={14} />
                  <span>Arcane Laboratory</span>
                </motion.div>
                <h1 className="text-6xl md:text-7xl font-bold tracking-tight text-alchemy-ink leading-tight font-fantasy">
                  Hero <span className="italic font-normal font-serif">Summoner</span>
                </h1>
                <p className="text-lg text-alchemy-ink/60 max-w-lg mx-auto leading-relaxed font-serif">
                  Forge legendary heroes from the binary stardust of the ancients.
                </p>
              </header>

              {/* Action Area */}
              <div className="w-full flex flex-col items-center gap-8">
                <motion.button
                  onClick={handleSummon}
                  disabled={isLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative px-10 py-5 bg-alchemy-stone text-alchemy-gold rounded-sm alchemy-border font-bold text-xl flex items-center gap-3 shadow-2xl hover:bg-alchemy-stone/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all overflow-hidden font-serif"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-alchemy-gold/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <Wand2 className={`group-hover:rotate-12 transition-transform ${isLoading ? 'animate-pulse' : ''}`} />
                  <span className="tracking-widest uppercase">{isLoading ? "Transmuting..." : "Summon Hero"}</span>
                </motion.button>

                {error && (
                  <p className="text-red-500 font-medium text-sm border border-red-100 bg-red-50 px-4 py-2 rounded-lg">
                    {error}
                  </p>
                )}

                <AnimatePresence mode="wait">
                  {(character || isLoading) && (
                    <motion.div
                      key={character?.name || 'loading'}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="w-full flex justify-center"
                    >
                      <CharacterCard 
                        character={character} 
                        imageUrl={imageUrl}
                        isLoading={isLoading}
                        isImageLoading={isImageLoading}
                        backstory={backstory}
                        isBackstoryLoading={isBackstoryLoading}
                        onGeneratePortrait={(style) => character && handleGeneratePortrait(character, style)}
                        onGenerateBackstory={() => character && handleGenerateBackstory(character)}
                        onSaveToDeck={handleSaveToDeck}
                        isSaved={character ? savedDeck.some(item => item.data.name === character.name) : false}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="deck-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full flex flex-col items-center space-y-8"
            >
              <header className="text-center">
                <h2 className="text-5xl font-black text-alchemy-gold font-fantasy uppercase tracking-tighter">Legendary Deck</h2>
                <p className="text-alchemy-ink/40 font-serif italic mt-2">The chronicles of your summoned immortals.</p>
              </header>

              {savedDeck.length === 0 ? (
                <div className="py-20 text-center">
                  <BookOpen size={64} className="mx-auto text-alchemy-gold/10 mb-4" />
                  <p className="text-alchemy-ink/30 font-serif italic text-xl">The grimoire is empty. Summon a hero to begin.</p>
                  <button 
                    onClick={() => setView("summon")}
                    className="mt-6 text-alchemy-gold border-b border-alchemy-gold/30 hover:border-alchemy-gold transition-all font-serif uppercase tracking-widest text-sm"
                  >
                    Return to summoning circle
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
                  {savedDeck.map((item) => (
                    <motion.div 
                      key={item.data.name}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group h-full"
                    >
                      <div className="transform scale-[0.8] origin-top h-[500px]">
                        <CharacterCard 
                          character={item.data}
                          imageUrl={item.imageUrl}
                          isLoading={false}
                        />
                      </div>
                      <div className="absolute top-4 right-4 z-40">
                         <button 
                           onClick={() => removeFromDeck(item.data.name)}
                           className="p-2 bg-red-900/80 text-white rounded-full hover:bg-red-700 transition-colors shadow-xl"
                         >
                           <Trash2 size={16} />
                         </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto pt-12 pb-4 text-xs uppercase tracking-[0.2em] font-bold text-alchemy-ink/10 z-10 font-serif">
        Digital Alchemy • Created with Gemini
      </footer>
    </div>
  );
}

