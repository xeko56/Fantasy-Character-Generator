import { motion, AnimatePresence } from "motion/react";
import { Shield, Sword, Wand2, Compass, Zap, User, Image as ImageIcon, RefreshCw, ScrollText, Heart, Stars, Bookmark, BookmarkCheck } from "lucide-react";
import { CharacterData } from "../lib/gemini";

interface CharacterCardProps {
  character: CharacterData | null;
  imageUrl: string | null;
  isLoading: boolean;
  isImageLoading?: boolean;
  backstory?: string | null;
  isBackstoryLoading?: boolean;
  onGeneratePortrait?: (style: "fantasy" | "cartoon") => void;
  onGenerateBackstory?: () => void;
  onSaveToDeck?: (character: CharacterData, imageUrl: string | null) => void;
  isSaved?: boolean;
}

export default function CharacterCard({ 
  character, 
  imageUrl, 
  isLoading, 
  isImageLoading = false,
  backstory = null,
  isBackstoryLoading = false,
  onGeneratePortrait,
  onGenerateBackstory,
  onSaveToDeck,
  isSaved = false
}: CharacterCardProps) {
  if (isLoading || !character) {
    return (
      <div className="w-full max-w-md bg-alchemy-stone/40 backdrop-blur-xl border border-alchemy-gold/30 rounded-lg p-8 flex flex-col items-center justify-center space-y-4 h-[600px] alchemy-border">
        <div className="animate-spin text-alchemy-gold">
          <Wand2 size={48} />
        </div>
        <p className="font-serif italic text-lg text-alchemy-gold/60">Summoning from the ethereal realms...</p>
      </div>
    );
  }

  const StatItem = ({ label, value, icon: Icon }: { label: string; value: number; icon: any }) => (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-2 text-alchemy-stone/70">
        <Icon size={14} className="group-hover:text-alchemy-gold transition-colors" />
        <span className="text-[10px] uppercase tracking-widest font-bold font-serif">{label}</span>
      </div>
      <span className="font-mono font-bold text-alchemy-bronze">{value}</span>
    </div>
  );

  const MainStat = ({ label, value, icon: Icon, colorClass }: { label: string; value: number; icon: any; colorClass: string }) => (
    <div className="flex flex-col items-center gap-1">
      <div className={`p-2 rounded-full border border-alchemy-stone/10 ${colorClass}`}>
        <Icon size={18} />
      </div>
      <span className="text-[10px] uppercase tracking-tighter font-bold font-serif text-alchemy-stone/60">{label}</span>
      <span className="text-xl font-fantasy font-black leading-none text-alchemy-stone">{value}</span>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="w-full max-w-sm bg-[#f5f2ed] border-8 border-[#8c6239] rounded-xl shadow-[0_25px_60px_rgba(0,0,0,0.6)] overflow-hidden parchment-texture relative mb-12 group"
    >
      {/* Decorative Ornate Borders */}
      <div className="absolute inset-0 border-[1px] border-[#8c6239]/20 pointer-events-none m-2" />
      <div className="absolute top-0 left-0 w-16 h-16 border-t-8 border-l-8 border-[#8c6239] m-[-8px] rounded-tl-lg z-10" />
      <div className="absolute top-0 right-0 w-16 h-16 border-t-8 border-r-8 border-[#8c6239] m-[-8px] rounded-tr-lg z-10" />
      <div className="absolute bottom-0 left-0 w-16 h-16 border-b-8 border-l-8 border-[#8c6239] m-[-8px] rounded-bl-lg z-10" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b-8 border-r-8 border-[#8c6239] m-[-8px] rounded-br-lg z-10" />

      {/* Save Button */}
      <div className="absolute top-4 right-4 z-30">
        <button
          onClick={() => onSaveToDeck?.(character, imageUrl)}
          className={`p-3 rounded-full shadow-lg transition-all ${isSaved ? 'bg-[#c5a059] text-white' : 'bg-[#f5f2ed] text-[#8c6239] border border-[#8c6239] hover:bg-[#8c6239] hover:text-white'}`}
          title={isSaved ? "Saved to Deck" : "Save to Deck"}
        >
          {isSaved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
        </button>
      </div>

      <div className="p-4 pt-10">
        <div className="flex flex-col items-center space-y-4">
          {/* Portrait Container */}
          <div className="relative w-full aspect-square max-w-[280px]">
            <div className="w-full h-full rounded-sm overflow-hidden border-4 border-[#8c6239] magic-glow bg-black/10 flex items-center justify-center relative">
              {imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt={character.name} 
                  className={`w-full h-full object-cover transition-opacity duration-500 ${isImageLoading ? 'opacity-30' : 'opacity-100'}`}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User size={80} className={`text-alchemy-stone/10 ${isImageLoading ? 'animate-pulse' : ''}`} />
              )}
              
              {isImageLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <RefreshCw className="animate-spin text-white" size={40} />
                </div>
              )}
            </div>
            
            {/* Identity Badge */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              <div className="bg-[#8c6239] text-[#f5f2ed] px-6 py-2 rounded-sm text-xs font-bold uppercase tracking-[0.25em] shadow-2xl whitespace-nowrap font-serif border border-[#c5a059]">
                {character.class}
              </div>
            </div>
          </div>

          {/* Name & Title */}
          <div className="text-center space-y-1 pt-6 px-4">
            <h2 className="text-3xl font-black tracking-tight text-alchemy-stone font-fantasy uppercase border-b-2 border-alchemy-stone/10 pb-1">{character.name}</h2>
            <p className="font-serif italic text-base text-alchemy-stone/50 font-bold uppercase tracking-widest pt-1">
              {character.race} • {character.alignment}
            </p>
          </div>

          {/* Combat Stats Row */}
          <div className="w-full grid grid-cols-3 gap-4 border-y-2 border-alchemy-stone/10 py-4 bg-alchemy-stone/5">
            <MainStat label="Strength" value={character.stats.strength} icon={Sword} colorClass="text-red-700" />
            <MainStat label="Health" value={character.stats.health} icon={Heart} colorClass="text-green-700" />
            <MainStat label="Mana" value={character.stats.mana} icon={Stars} colorClass="text-blue-700" />
          </div>

          {/* Utility Buttons */}
          <div className="flex flex-wrap justify-center gap-2 w-full px-2">
            <button
              onClick={() => onGeneratePortrait?.("fantasy")}
              disabled={isImageLoading}
              className="px-2 py-1.5 rounded-sm border border-[#8c6239]/40 text-[#8c6239] hover:bg-[#8c6239] hover:text-[#f5f2ed] transition-all text-[9px] font-bold uppercase tracking-widest disabled:opacity-50 font-serif flex-1 flex justify-center items-center gap-1"
            >
              <ImageIcon size={10} /> {imageUrl ? "Regen Art" : "Gen Art"}
            </button>
            <button
              onClick={() => onGeneratePortrait?.("cartoon")}
              disabled={isImageLoading}
              className="px-2 py-1.5 rounded-sm border border-[#8c6239]/40 text-[#8c6239] hover:bg-[#8c6239] hover:text-[#f5f2ed] transition-all text-[9px] font-bold uppercase tracking-widest disabled:opacity-50 font-serif flex-1 flex justify-center items-center gap-1"
            >
              <Stars size={10} /> {imageUrl ? "Regen Codex" : "Gen Codex"}
            </button>
            <button
              onClick={() => onGenerateBackstory?.()}
              disabled={isBackstoryLoading}
              className="px-2 py-1.5 rounded-sm border border-[#8c6239]/40 text-[#8c6239] hover:bg-[#8c6239] hover:text-[#f5f2ed] transition-all text-[9px] font-bold uppercase tracking-widest disabled:opacity-50 font-serif w-full flex justify-center items-center gap-1"
            >
              <ScrollText size={10} /> {backstory ? "Regen History" : "Uncover Origin"}
            </button>
          </div>

          {/* Backstory Display */}
          <AnimatePresence>
            {backstory && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full bg-alchemy-stone/5 p-4 rounded-sm border-l-4 border-[#8c6239] overflow-hidden"
              >
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#8c6239] mb-1 font-serif opacity-70">Arcane Records</h4>
                <p className="text-xs text-alchemy-stone italic leading-relaxed font-serif">
                  {backstory}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Attribute Stats Grid */}
          <div className="w-full grid grid-cols-2 gap-x-6 gap-y-2 px-2 pb-2">
            <StatItem label="Dexterity" value={character.stats.dexterity} icon={Zap} />
            <StatItem label="Intelligence" value={character.stats.intelligence} icon={Wand2} />
            <StatItem label="Wisdom" value={character.stats.wisdom} icon={Compass} />
            <StatItem label="Charisma" value={character.stats.charisma} icon={User} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

