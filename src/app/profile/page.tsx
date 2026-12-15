"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useMutation, useQuery } from "convex/react";
import { useConvexAuth, useAuthActions } from "@convex-dev/auth/react";
import { useEffect, useState, useRef } from "react";
import { api } from "../../../convex/_generated/api";
import { IoPerson, IoArrowBack, IoWalk, IoPencil } from "react-icons/io5";
import { GiCardAceSpades } from "react-icons/gi";
import { CiMenuKebab } from "react-icons/ci";
import { FunctionReturnType } from "convex/server";
import { rankMaterials } from "@/lib/rankMaterials";
import { Slide, toast, ToastContainer } from "react-toastify";

export default function ProfilePage() {
    const router = useRouter();
    const { isAuthenticated, isLoading } = useConvexAuth();
    const { signOut } = useAuthActions();
    
    useEffect(() => {
        if (!isLoading && !isAuthenticated) { router.replace("/auth"); }
    }, [isAuthenticated, isLoading, router]);
    
    const userId = useQuery(api.users.getUserId);
    const user = useQuery(api.users.getUser);
    const stats = useQuery(api.stats.getStats, userId ? { userId: userId } : "skip");
    const games = useQuery(api.stats.getGames, userId ? { userId: userId } : "skip");
    const achievementProgress = useQuery(api.achievements.getAchievements, {});
    const cards = useQuery(api.cards.getCards);
    const friends = useQuery(api.friends.getFriends);
    const invites = useQuery(api.invites.getInvites);
        
    const acceptInvite = useMutation(api.invites.acceptInvite);
    const declineInvite = useMutation(api.invites.declineInvite);
    const joinGame = useMutation(api.games.join);
    const updateUser = useMutation(api.users.update);
    const generateUploadUrl = useMutation(api.users.generateUploadUrl);
    const updateCards = useMutation(api.cards.updateCards);
    const sync = useMutation(api.achievements.syncAchievements);

    const [isMenu, setIsMenu] = useState<boolean>(false);
    
    const [isEditProfile, setIsEditProfile] = useState<boolean>(false);
    const [username, setUsername] = useState<string>("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const profileSaveRef = useRef(false);
    
    const [isModify, setIsModify] = useState<boolean>(false);
    const [backColor, setBackColor] = useState<string>("bg-blue-600");
    const [faceColor, setFaceColor] = useState<string>("bg-white");
    const [backPattern, setBackPattern] = useState<string>("default");
    const [facePattern, setFacePattern] = useState<string>("none");
    const [backEffect, setBackEffect] = useState<string>("none");
    const [faceEffect, setFaceEffect] = useState<string>("none");
    const [unlockedColors, setUnlockedColors] = useState<string[]>([]);
    const [unlockedPatterns, setUnlockedPatterns] = useState<string[]>([]);
    const [unlockedEffects, setUnlockedEffects] = useState<string[]>([]);
    const cardColors = ["bg-blue-600", "bg-white", ...unlockedColors];
    const cardPatterns = ["none", "default", ...unlockedPatterns];
    const cardEffects = ["none", ...unlockedEffects];

    const getCardColorName = (color: string) => {
        if (color === "bg-blue-600") return "Blue";
        if (color === "bg-white") return "White";

        const achievement = achievementProgress
            ?.flatMap(({ achievements }) => achievements)
            .find((achievement) => "color" in achievement && achievement.color === color);

        return achievement && "colorName" in achievement ? achievement.colorName : "";
    };

    const getCardPatternName = (pattern: string) => {
        if (pattern === "default") return "Default";
        if (pattern === "none") return "None";

        const achievement = achievementProgress
            ?.flatMap(({ achievements }) => achievements)
            .find((achievement) => "pattern" in achievement && achievement.pattern === pattern);

        return achievement && "patternName" in achievement ? achievement.patternName : "";
    };

    const getCardEffectName = (effect: string) => {
        if (effect === "none") return "None";

        const achievement = achievementProgress
            ?.flatMap(({ achievements }) => achievements)
            .find((achievement) => "effect" in achievement && achievement.effect === effect);

        return achievement && "effectName" in achievement ? achievement.effectName : "";
    };

    const [isShowAchievements, setIsShowAchievements] = useState<boolean>(false);

    useEffect(() => {
        if (userId && invites && invites?.length > 0) {
            for (const invite of invites) {
                toast(`📩 You got a game invite from ${friends?.find(friend => friend?.userId === invite.sender)?.username}!`, {
                    toastId: `invite-${invite._id}`,
                    position: "top-right",
                    autoClose: 30000,
                    hideProgressBar: false,
                    closeOnClick: false,
                    pauseOnHover: false,
                    draggable: true,
                    progress: undefined,
                    pauseOnFocusLoss: false,
                    rtl: false,
                    theme: "dark",
                    transition: Slide,
                    onClick: async () => {
                        await joinGame({ pin: invite.gamePin, player: userId });
                        await acceptInvite({ inviteId: invite._id });
                        router.push(`/game/${invite.gamePin}`);
                    },
                    onClose: async () => {
                        await declineInvite({ inviteId: invite._id });
                    }
                });
            }
        }
    }, [invites])

    const handleDone = async () => {
        if (profileSaveRef.current) return;
        profileSaveRef.current = true;

        try {
            let imageId = user?.image;
    
            if (selectedImage) {
                const postUrl = await generateUploadUrl();
                const result = await fetch(postUrl, {
                    method: "POST",
                    headers: { "Content-Type": selectedImage.type },
                    body: selectedImage,
                });
                const { storageId } = await result.json();
                imageId = storageId;
            }
    
            await updateUser({
                username: username,
                image: imageId,
            });
            
            setIsEditProfile(false);
            setSelectedImage(null);
            setImagePreview(null);
        } finally {
            profileSaveRef.current = false;
        }
    };

    const handleCancel = () => {
        setIsEditProfile(false);
        setUsername(user?.username || "");
        setSelectedImage(null);
        setImagePreview(null);
    };

    const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    if (isLoading) {
		return (
			<main className="loading-main">
				<h1 className="loading-h1">Loading...</h1>
			</main>
		)
	}

    if (!isAuthenticated) {
        return null;
    }
    
    return (
        <main>
            <ToastContainer
                newestOnTop={false}
                className="!rounded-sm !left-auto !right-8 !w-[calc(100vw-4rem)] sm:!right-0 sm:!w-[320px]"
                progressClassName="!rounded-xl !bg-green-800"
                toastClassName="!rounded-sm !bg-green-600 !text-white"
            />

            <header>
                <h1>Profile</h1>
                <p className="header-p">
                    Observe your stats or edit your profile
                </p>
            </header>

            <div className="back-arrow-div">
                <IoArrowBack className="back-arrow-icon" onClick={() => router.push("/")} />
            </div>

            <div className="back-arrow-div !right-3 !left-auto">
            </div>

            <div className="main-div flex flex-col">
                <div className="flex items-center justify-start gap-4 relative">
                    <div className="relative shrink-0">
                        <div className="profile-pic-div-non-absolute relative !w-[80px] !h-[80px] sm:!w-[100px] sm:!h-[100px]">
                            {user?.imageUrl ? (
                                <Image 
                                src={user.imageUrl} 
                                alt="Avatar" 
                                fill
                                className="object-cover"
                                />
                            ) : (
                                <IoPerson className="profile-pic-icon !w-[70px] !h-[70px] sm:!w-[84px] sm:!h-[84px]" />
                            )}
                        </div>
                        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                            <div
                                className={`${cards?.backColor} card-pattern-${cards?.backPattern} absolute -bottom-1 left-1/2 -translate-x-1/2 -rotate-[70deg] origin-bottom rounded-sm w-[15px] h-[23px] border border-white/60 shadow-sm shadow-black/50`}
                                style={cards?.backColor.startsWith("#") ? { backgroundColor: cards.backColor } : undefined}
                            ></div>
                            <div
                                className={`${cards?.faceColor} card-pattern-${cards?.facePattern} absolute -bottom-1 left-1/2 -translate-x-1/2 rotate-[70deg] origin-bottom rounded-sm w-[15px] h-[23px] border border-white/60 shadow-sm shadow-black/50`}
                                style={cards?.faceColor.startsWith("#") ? { backgroundColor: cards.faceColor } : undefined}
                            ></div>
                        </div>
                    </div>
                    
                    <div className="flex flex-row items-center gap-4 overflow-hidden">
                        <div>
                            <h2 className="!text-2xl truncate max-w-[200px]">{user?.username || "Username"}</h2>
                            <h2 className="!text-[12px] !font-normal text-zinc-500">{user?.email || "Email"}</h2>
                            {/* <div className="flex flex-row gap-2 mt-1">
                                <div
                                    className={`${cards?.backColor} card-pattern-${cards?.backPattern} rounded-sm w-[15px] h-[23px] border border-white/60 shadow-sm shadow-black/50 sm:w-[15px] sm:h-[24px]`}
                                    style={cards?.backColor.startsWith("#") ? { backgroundColor: cards.backColor } : undefined}
                                ></div>
                                <div
                                    className={`${cards?.faceColor} card-pattern-${cards?.facePattern} rounded-sm w-[15px] h-[23px] border border-white/60 shadow-sm shadow-black/50 sm:w-[15px] sm:h-[24px]`}
                                    style={cards?.faceColor.startsWith("#") ? { backgroundColor: cards.faceColor } : undefined}
                                ></div>
                            </div> */}
                        </div>
                    </div>

                    <CiMenuKebab 
                        className="menu-icon" 
                        onClick={() => setIsMenu(true)}
                    />

                    {isMenu && (
                        <div 
                            className="fixed inset-0 bg-black/20 backdrop-blur-xs z-50 flex items-center justify-center p-4"
                            onClick={() => setIsMenu(false)}
                        >
                            <div className="main-div absolute !bg-zinc-800 top-26 right-6 !w-[220px] !pt-3 !border-white/50 shadow-inner shadow-black/30">
                                <div
                                    className="flex flex-row items-center justify-between border-b-1 border-zinc-500 pb-1.5 px-0.5"
                                    onClick={() => {
                                        setUsername(user?.username || "");
                                        setIsEditProfile(true);
                                        setIsMenu(false);
                                    }}
                                >
                                    <p className="font-bold text-lg hover:text-zinc-300 active:scale-[0.9]">Edit profile</p>

                                    <IoPencil className="edit-icon" />
                                </div>
                                
                                <div
                                    className="flex flex-row items-center justify-between border-b-1 border-zinc-500 py-1.5 px-0.5"
                                    onClick={async () => {
                                        if (userId) {
                                            setBackColor(cards?.backColor ?? "bg-blue-600");
                                            setFaceColor(cards?.faceColor ?? "bg-white");
                                            setUnlockedColors(cards?.colors ?? []);
                                            setBackPattern(cards?.backPattern ?? "default");
                                            setFacePattern(cards?.facePattern ?? "none");
                                            setUnlockedPatterns(cards?.patterns ?? []);
                                            setBackEffect(cards?.backEffect ?? "none");
                                            setFaceEffect(cards?.faceEffect ?? "none");
                                            setUnlockedEffects(cards?.effects ?? []);
                                        }
                                        setIsModify(true);
                                        setIsMenu(false);
                                    }}
                                >
                                    <p className="font-bold text-lg hover:text-zinc-300 active:scale-[0.9]">Modify Cards</p>

                                    <GiCardAceSpades className="card-icon" />
                                </div>  
                                
                                <div 
                                    className="flex flex-row items-center justify-between pt-1.5 px-0.5"
                                    onClick={() => {
                                        signOut();
                                        setIsMenu(false);
                                    }}
                                >
                                    <p className="font-bold text-lg hover:text-zinc-300 active:scale-[0.9]">Sign Out</p>

                                    <IoWalk className="sign-out-icon" />
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                <div className="border-t border-zinc-700 py-2.5 mt-3 sm:py-4">
                    <div
                        className="text-zinc-500 text-[11px] -mt-2.5 mb-0.5 font-medium text-right hover:!text-green-600 transition-colors"
                        onClick={() => setIsShowAchievements(true)}
                    >
                        See all achievements
                    </div>

                    <div className="flex flex-row items-start justify-between gap-2">
                        {achievementProgress?.filter(({ category }) => category !== "oneOfEverything").map(({ category, label, best }) => {
                            const material = best ? rankMaterials[best.rank - 1] : null;

                            return (
                                <div key={category} className="flex w-[65px] flex-col items-center gap-1">
                                    <div
                                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-sm font-bold shadow-inner shadow-black/30"
                                        style={{ background: material?.background ?? "#27272a" }}
                                    >
                                        {best ? best.required : "—"}
                                    </div>
                                    <span className="text-center text-[9px] leading-tight text-zinc-400">{label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-y-2 gap-x-6 border-t border-zinc-700 py-2.5 px-1 sm:gap-y-3 sm:py-4">
                    <div className="profile-stats-div">
                        <p className="profile-stats-p">GAMES:</p>
                        <strong className="profile-stats-strong">{stats?.games?.toString() || 0}</strong>
                    </div>

                    <div className="profile-stats-div">
                        <p className="profile-stats-p">LOSS%:</p>
                        <strong className="profile-stats-strong">{stats ? ((stats.lostGames * 100) / (stats.games || 1)).toFixed(1) : 0}%</strong>
                    </div>

                    <div className="profile-stats-div">
                        <p className="profile-stats-p">LOST GAMES:</p>
                        <strong className="profile-stats-strong">{stats?.lostGames?.toString() || 0}</strong>
                    </div>

                    <div className="profile-stats-div">
                        <p className="profile-stats-p">DRIVING SIPS:</p>
                        <strong className="profile-stats-strong">{stats?.drivingSips?.toString() || 0}</strong>
                    </div>

                    <div className="profile-stats-div">
                        <p className="profile-stats-p">SIPS GIVEN:</p>
                        <strong className="profile-stats-strong">{stats?.sipsGiven?.toString() || 0}</strong>
                    </div>

                    <div className="profile-stats-div">
                        <p className="profile-stats-p">DRIVING RECORD:</p>
                        <strong className="profile-stats-strong">{stats?.drivingRecord?.toString() || 0}</strong>
                    </div>

                    <div className="profile-stats-div">
                        <p className="profile-stats-p">SIPS RECEIVED:</p>
                        <strong className="profile-stats-strong">{stats?.sipsReceived?.toString() || 0}</strong>
                    </div>
                    
                    <div className="profile-stats-div">
                        <p className="profile-stats-p">CLEAN DRIVES:</p>
                        <strong className="profile-stats-strong">{stats?.cleanDrives?.toString() || 0}</strong>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-start h-[185px] overflow-y-auto border-t border-zinc-700 pt-0 mt-0 sm:h-[350px]">
                    {games ? (games.map((game, idx) => (
                        <div key={idx} className="flex flex-row items-center justify-between gap-2 p-2 w-full border-b border-zinc-800">
                            <p className="text-zinc-400 font-medium text-base sm:text-lg">
                                {new Date(game._creationTime).toLocaleDateString()} <br /> 
                                {new Date(game._creationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>

                            <div>
                                {game.drive.loser === userId ? (<strong className="text-red-700">LOST</strong>) : ""}
                                {game.drive.loser === userId ? (<strong className="ml-2">({game.drive.sips})</strong>) : ""}
                            </div>

                            <div className="flex flex-row items-center justify-center gap-4 sm:gap-12">
                                <div className="flex items-baseline justify-end w-[40px]">
                                    <span className="text-xl font-bold mr-2 sm:text-3xl">{game.base.sips?.find(entry => entry.userId === userId)?.sipsGiven ?? 0}</span>
                                    <span className="text-xs font-medium text-zinc-400 uppercase sm:text-base">G</span>
                                </div>
                                <div className="flex items-baseline justify-end w-[40px]">
                                    <span className="text-xl font-bold mr-2 sm:text-3xl">{game.base.sips?.find(entry => entry.userId === userId)?.sipsReceived ?? 0}</span>
                                    <span className="text-xs font-medium text-zinc-400 uppercase sm:text-base">R</span>
                                </div>
                            </div>
                        </div>
                    ))) : (
                        <p className="italic-text p-2">No games played.</p>
                    )}
                </div>
            </div>

            {isEditProfile && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="main-div max-w-md !p-2 relative">
                        <h2 className="text-center pt-2 mb-4">Edit Profile</h2>

                        <div className="back-arrow-div !m-0 !absolute top-4 left-4">
                            <IoArrowBack className="back-arrow-icon" onClick={handleCancel} />
                        </div>
                        
                        <div className="flex flex-col gap-6 mb-6">
                            <div className="flex flex-col items-center gap-4">
                                <div className="w-[120px] h-[120px] bg-zinc-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden relative sm:w-[144px] sm:h-[144px]">
                                    {imagePreview || user?.imageUrl ? (
                                        <Image 
                                            src={imagePreview || user?.imageUrl || ""} 
                                            alt="Avatar" 
                                            fill
                                            className="object-cover"
                                        />
                                    ) : (
                                        <IoPerson className="text-zinc-300 w-[84px] h-[84px] sm:w-[101px] sm:h-[101px]" />
                                    )}
                                </div>
                                
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={onImageChange} 
                                    className="hidden" 
                                    ref={fileInputRef} 
                                />
                                <button 
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="!bg-zinc-800 hover:!bg-zinc-700 !text-sm !py-1.5 px-4 !shadow-none border border-zinc-700"
                                >
                                    Change Avatar
                                </button>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm text-zinc-400">Username</label>
                                <input 
                                    type="text" 
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter username"
                                />
                            </div>
                        </div>
                        
                        <button
                            onClick={handleDone}
                        >
                            Done
                        </button>

                    </div>
                </div>
            )}

            {isModify && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="main-div max-w-md !p-2 relative">
                        <h2 className="text-center pt-2 mb-4">Modify your cards</h2>

                        <div className="back-arrow-div !m-0 !absolute top-4 left-4">
                            <IoArrowBack className="back-arrow-icon" onClick={() => setIsModify(false)} />
                        </div>

                        <div className="flex flex-col items-center justify-between gap-4 mb-8">
                            <div className="flex flex-col items-center gap-2">
                                <p className="font-bold">Back</p>
                                <div className="grid w-full grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,2fr)] items-center gap-2">
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-2">
                                        {cardColors.map((color, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setBackColor(color)}
                                                className={`${color.startsWith("#") ? "" : color} flex items-center justify-center overflow-hidden rounded-md cursor-pointer transition-all ${
                                                    backColor === color
                                                        ? "w-[36px] h-[36px] outline outline-2 outline-offset-2 outline-white"
                                                        : "w-[36px] h-[36px]"
                                                }`}
                                                style={color.startsWith("#") ? { backgroundColor: color } : undefined}
                                            >
                                                <span className={`text-center text-[7px] font-bold leading-[8px] ${color === "bg-white" ? "text-zinc-900" : "text-white drop-shadow"}`}>
                                                    {getCardColorName(color)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-2">
                                        {cardPatterns.map((pattern, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setBackPattern(pattern)}
                                                className={`${backColor.startsWith("#") ? "" : backColor} ${/^[a-z0-9-]+$/.test(pattern) ? `card-pattern-${pattern}` : ""} relative flex items-center justify-center overflow-hidden rounded-md cursor-pointer transition-all ${
                                                    backPattern === pattern
                                                        ? "w-[36px] h-[36px] outline outline-2 outline-offset-2 outline-white"
                                                        : "w-[36px] h-[36px]"
                                                }`}
                                                style={backColor.startsWith("#") ? { backgroundColor: backColor } : undefined}
                                            >
                                                {pattern === "default" && (
                                                    <span aria-hidden="true" className={`absolute flex h-[28px] w-[20px] items-center justify-center rounded-sm border text-[12px] font-black leading-none border-white/40 text-white/30`}>
                                                        ?
                                                    </span>
                                                )}
                                                <span className={`relative text-center text-[7px] font-bold leading-[8px] [overflow-wrap:anywhere] ${backColor === "bg-white" ? "text-zinc-900" : "text-white drop-shadow"}`}>
                                                    {getCardPatternName(pattern)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-2">
                                        {cardEffects.map((effect, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setBackEffect(effect)}
                                                className={`${backColor.startsWith("#") ? "" : backColor} card-with-effect flex items-center justify-center overflow-hidden rounded-md cursor-pointer transition-all ${
                                                    backEffect === effect
                                                        ? "w-[36px] h-[36px] outline outline-2 outline-offset-2 outline-white"
                                                        : "w-[36px] h-[36px]"
                                                }`}
                                                style={backColor.startsWith("#") ? { backgroundColor: backColor } : undefined}
                                            >
                                                {effect !== "none" && /^[a-z0-9-]+$/.test(effect) && <span className={`card-effect card-effect-${effect}`} aria-hidden="true" />}
                                                <span className={`relative text-center text-[7px] font-bold leading-[8px] [overflow-wrap:anywhere] ${backColor === "bg-white" ? "text-zinc-900" : "text-white drop-shadow"}`}>
                                                    {getCardEffectName(effect)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-2">
                                <p className="font-bold">Face</p>
                                <div className="grid w-full grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,2fr)] items-center gap-2">
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-2">
                                        {cardColors.map((color, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setFaceColor(color)}
                                                className={`${color.startsWith("#") ? "" : color} flex items-center justify-center overflow-hidden rounded-md cursor-pointer transition-all ${
                                                    faceColor === color
                                                        ? "w-[36px] h-[36px] outline outline-2 outline-offset-2 outline-white"
                                                        : "w-[36px] h-[36px]"
                                                }`}
                                                style={color.startsWith("#") ? { backgroundColor: color } : undefined}
                                            >
                                                <span className={`text-center text-[7px] font-bold leading-[8px] min-w-0 w-full px-0.5 ${color === "bg-white" ? "text-zinc-900" : "text-white drop-shadow"}`}>
                                                    {getCardColorName(color)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-2">
                                        {cardPatterns.filter((pattern) => pattern !== "default").map((pattern, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setFacePattern(pattern)}
                                                className={`${faceColor.startsWith("#") ? "" : faceColor} ${/^[a-z0-9-]+$/.test(pattern) ? `card-pattern-${pattern}` : ""} flex items-center justify-center overflow-hidden rounded-md cursor-pointer transition-all ${
                                                    facePattern === pattern
                                                        ? "w-[36px] h-[36px] outline outline-2 outline-offset-2 outline-white"
                                                        : "w-[36px] h-[36px]"
                                                }`}
                                                style={faceColor.startsWith("#") ? { backgroundColor: faceColor } : undefined}
                                            >
                                                <span className={`text-center text-[7px] font-bold leading-[8px] [overflow-wrap:anywhere] ${faceColor === "bg-white" ? "text-zinc-900" : "text-white drop-shadow"}`}>
                                                    {getCardPatternName(pattern)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-2">
                                        {cardEffects.map((effect, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setFaceEffect(effect)}
                                                className={`${faceColor.startsWith("#") ? "" : faceColor} card-with-effect flex items-center justify-center overflow-hidden rounded-md cursor-pointer transition-all ${
                                                    faceEffect === effect
                                                        ? "w-[36px] h-[36px] outline outline-2 outline-offset-2 outline-white"
                                                        : "w-[36px] h-[36px]"
                                                }`}
                                                style={faceColor.startsWith("#") ? { backgroundColor: faceColor } : undefined}
                                            >
                                                {effect !== "none" && /^[a-z0-9-]+$/.test(effect) && <span className={`card-effect card-effect-${effect}`} aria-hidden="true" />}
                                                <span className={`relative text-center text-[7px] font-bold leading-[8px] [overflow-wrap:anywhere] ${faceColor === "bg-white" ? "text-zinc-900" : "text-white drop-shadow"}`}>
                                                    {getCardEffectName(effect)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={async () => {
                                if (userId) {
                                    await updateCards({ userId, backColor, faceColor, backPattern, facePattern, backEffect, faceEffect });
                                }
                                setIsModify(false);
                            }}
                        >
                            Save
                        </button>
                    </div>
                </div>
            )}

            {isShowAchievements && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="main-div max-w-md !p-2 relative">
                        <h2 className="text-center pt-2 mb-6">Achievements</h2>

                        <div 
                            className="absolute right-2 top-2 bg-zinc-600 p-1.5 rounded-xl active:scale-[0.9]"
                            onClick={async () => await sync({})}
                        >
                            Sync
                        </div>

                        <div className="mb-6 flex flex-wrap justify-center gap-x-3 gap-y-2">
                            {rankMaterials.map(({ name, background }) => (
                                <div 
                                    key={name} 
                                    className="flex items-center"
                                >
                                    <div className="flex flex-row items-center gap-1">
                                        <span
                                            className="h-6 w-6 rounded border border-white/20 shadow-inner shadow-black/30"
                                            style={{ background }}
                                        />
                                        <span className="text-sm text-zinc-300">{name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex max-h-[60vh] flex-col gap-8 overflow-y-auto mb-6">
                            {achievementProgress?.map(({ category, label, achievements: categoryAchievements }) => (
                                <div key={category} className="flex flex-col items-center gap-1">
                                    <h3 className="text-sm font-semibold">{label}</h3>
                                    <div className="flex flex-row items-center justify-center flex-wrap gap-4">
                                        {categoryAchievements.map((achievement) => {
                                            const material = rankMaterials[achievement.rank - 1];

                                            return (
                                                <div key={achievement.name} className="relative">
                                                    <div
                                                        key={achievement.name}
                                                        className={`w-[70px] h-[50px] flex items-center justify-center rounded-md border border-white/20 font-bold text-zinc-900 shadow-inner shadow-black/30 ${achievement.earned ? "" : "grayscale opacity-25"}`}
                                                        style={{ background: material.background }}
                                                    >
                                                        <p className={`text-xl text-center ${category === "oneOfEverything" ? "!text-[9px]" : ""}`}>
                                                            {category === "oneOfEverything" ? achievement.text : achievement.required}
                                                        </p>
                                                    </div>

                                                    {achievement.earned && 
                                                        <p 
                                                            className="absolute w-full text-center text-[8px] opacity-70"
                                                            style={"color" in achievement ? { color: achievement.color } : undefined}
                                                        >
                                                            {"color" in achievement ? achievement.colorName : "pattern" in achievement ? achievement.patternName : "effect" in achievement ? achievement.effectName : ""}
                                                        </p>
                                                    }
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={async () => setIsShowAchievements(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}