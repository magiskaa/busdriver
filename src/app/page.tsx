"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { SubmitEvent, useEffect, useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { IoPerson, IoBug, IoArrowBack, IoSend, IoThumbsUpSharp, IoThumbsDownSharp, IoCheckboxOutline, IoCheckbox, IoSearchSharp, IoTimeOutline } from "react-icons/io5";
import Image from "next/image";
import { ToastContainer, toast, Slide } from 'react-toastify';
import { BsPersonCheckFill, BsPersonPlusFill } from "react-icons/bs";
import { TbMailCheck } from "react-icons/tb";
import { rankMaterials } from "@/lib/rankMaterials";

export default function Home() {
	const router = useRouter();
	const { isAuthenticated, isLoading } = useConvexAuth();

	useEffect(() => {
		if (!isLoading && !isAuthenticated) { router.replace("/auth"); }
	}, [isAuthenticated, isLoading, router]);

	const userId = useQuery(api.users.getUserId);
    const user = useQuery(api.users.getUser);
	const ongoingGame = useQuery(api.games.getOngoing, userId ? { userId: userId } : "skip");
    const cards = useQuery(api.cards.getCards);
	const friendRequests = useQuery(api.friends.getRequests);
	const friendRequestsByMe = useQuery(api.friends.getRequestsByMe);
	const friendships = useQuery(api.friends.getFriendships);
	const friends = useQuery(api.friends.getFriends);
	const invites = useQuery(api.invites.getInvites);
	
	const sendRequest = useMutation(api.friends.sendRequest);
	const acceptRequest = useMutation(api.friends.acceptRequest);
	const acceptInvite = useMutation(api.invites.acceptInvite);
	const declineInvite = useMutation(api.invites.declineInvite);
	const createGame = useMutation(api.games.create);
	const joinGame = useMutation(api.games.join);
    const users = useQuery(api.users.getUsers);
    const reports = useQuery(api.reports.get);
	const addReport = useMutation(api.reports.add);
	const like = useMutation(api.reports.like);
	const dislike = useMutation(api.reports.dislike);
	const fixed = useMutation(api.reports.fixed);

	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	
	const [pin, setPin] = useState<string>("");
	const [isFriends, setIsFriends] = useState<boolean>(false);
	const [isJoining, setIsJoining] = useState<boolean>(false);
	const [isProfile, setIsProfile] = useState<boolean>(false);
	const [profileId, setProfileId] = useState<Id<"users"> | undefined>(undefined);
	const achievementProgress = useQuery(api.achievements.getAchievements, profileId ? { userId: profileId } : "skip");
    const [isBugReportList, setIsBugReportList] = useState<boolean>(false);
	const [isBugReport, setIsBugReport] = useState<boolean>(false);
	const [text, setText] = useState<string>("");
	
	const [isSearch, setIsSearch] = useState<boolean>(false);
	const [searchText, setSearchText] = useState("");
	const username = searchText.trim();
	const searchResults = useQuery(api.users.searchUser, isSearch && username ? { username } : "skip");

	const profilePlayer = friends?.find(friend => friend?.userId === profileId);
	const profileImageUrl = profilePlayer?.imageUrl;
	const profileStats = profilePlayer?.stats && {
		games: profilePlayer?.stats.games ?? 0,
		lostGames: profilePlayer?.stats.lostGames ?? 0,
		received: profilePlayer?.stats.sipsReceived ?? 0,
		given: profilePlayer?.stats.sipsGiven ?? 0,
		drivingSips: profilePlayer?.stats.drivingSips ?? 0,
		drivingRecord: profilePlayer?.stats.drivingRecord ?? 0,
		cleanDrives: profilePlayer?.stats.cleanDrives ?? 0
	};

	const getCardColorTextClass = (color?: string) => {
        if (color === "bg-blue-600") return "!text-blue-600";
        if (color === "bg-white") return "!text-white";
        return "";
    };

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
						setIsJoining(true);
						try {
							await joinGame({ pin: invite.gamePin, player: userId });
							await acceptInvite({ inviteId: invite._id });
							router.push(`/game/${invite.gamePin}`);
						} catch {
							setErrorMessage("Joining the game failed. Try to join by entering the game PIN.");
						} finally {
							setIsJoining(false);
						}
					},
					onClose: async () => {
						await declineInvite({ inviteId: invite._id });
					}
				});
			}
		}
	}, [invites])

	if (isLoading) {
		return (
			<main className="loading-main">
				<h1 className="loading-h1">Loading...</h1>
			</main>
		);
	}

	if (!isAuthenticated) {
		return null;
	}
	
	const handleJoining = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		
		if (!userId) {
			setErrorMessage("Joining the game failed. Sign out and log in again.");
			return;
		}
		if (ongoingGame) {
			setErrorMessage("You can't join another game, join to the ongoing game from below.");
			return;
		}

		const trimmedPin = pin.trim();
		if (!trimmedPin) {
			setErrorMessage("Enter a PIN code before joining.");
			return;
		}
		if (trimmedPin.length != 4) {
			setErrorMessage("Enter a PIN code that is 4 characters long.");
			return;
		}
		
		setIsJoining(true);
		setErrorMessage(null);
		
		try {
			await joinGame({ pin: trimmedPin, player: userId });
			router.push(`/game/${trimmedPin}`);
		} catch {
			setErrorMessage("Joining the game failed. Check that you have the right PIN.");
		} finally {
			setIsJoining(false);
		}
	}
	
	if (isJoining) {
		return (
			<main className="loading-main">
				<h1 className="loading-h1">Joining Game...</h1>
			</main>
		)
	}
	
	const handleCreating = async () => {
		if (!userId) {
			setErrorMessage("Creating the game failed. Sign out and log in again.");
			return;
		}
		if (ongoingGame) {
			setErrorMessage("You can't create a game, join to the ongoing game from below.");
			return;
		}

		try {
			const res = await createGame({ userId: userId });
			router.push(`/game/${res.pin}`);
		} catch {
			setErrorMessage("Creating the game failed. Try again.");
		}
	}

	const handleOngoing = async () => {
		if (ongoingGame) {
			router.push(`/game/${ongoingGame}`);
		}
	};

    const handleSend = async () => {
		if (!userId) {
			setErrorMessage("Sending bug report failed. Sign out and log in again.");
			return;
		}
		if (!text || text.length < 3) {
			return;
		}

		try {
			await addReport({ userId: userId, text });
		} catch {
			setErrorMessage("Sending bug report failed. Try again.");
		} finally {
			toast('🪲 Bug report sent successfully!', {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                pauseOnFocusLoss: true,
                rtl: false,
                theme: "dark",
                transition: Slide,
            });
		}
		setIsBugReport(false);
    };

	return (
		<main>
			<ToastContainer
				newestOnTop={false}
				className="!rounded-sm !left-auto !right-8 !w-[calc(100vw-4rem)] sm:!right-0 sm:!w-[320px]"
				progressClassName="!rounded-xl !bg-green-800"
				toastClassName="!rounded-sm !bg-green-600 !text-white"
			/>

			<header>
				<h1>Busdriver</h1>
				<p className="header-p">
					Jägershot is 12
				</p>
			</header>

			<div 
				className="w-[40px] h-[40px] flex items-center justify-center absolute left-3 top-3 bg-zinc-800/70 rounded-full active:scale-[0.95] sm:w-[60px] sm:h-[60px] sm:left-12 sm:top-8"
				onClick={() => setIsBugReportList(true)}
			>
				<IoBug className="bug-icon" />
			</div>

			<div className="profile-pic-div !fixed active:scale-[0.95]">
				{user?.imageUrl ? (
					<Image
						src={user?.imageUrl || ""} 
						alt="Avatar" 
						fill
						className="object-cover"
						onClick={() => router.push("/profile")}
					/>
				) : (
					<IoPerson className="profile-pic-icon" onClick={() => router.push("/profile")} />
				)}
			</div>

			{errorMessage && <p className="error-p">{errorMessage ?? "Error occurred. Please try again."}</p>}

			<div className="flex flex-col w-full gap-4 sm:gap-8 overflow-y-scroll">
				<div className="main-div">
					<h2 className="-mt-1">Play</h2>

					{ongoingGame ? (
						<div>
							<p className="main-p">
								Join back to a game that is not yet finished.
							</p>
							<button
								className="mt-2 sm:mt-4 sm:py-2"
								disabled={!ongoingGame}
								onClick={handleOngoing}
								>
								{ongoingGame ? "Join" : "No ongoing game"}
							</button>
						</div>
					) : (
						<div>
							<p className="main-p">
								Join a game by entering it&apos;s 4 character PIN code.
							</p>
							<form className="mt-2 flex flex-col sm:mt-2" onSubmit={handleJoining}>
								<div className="grid grid-cols-2 gap-x-3">
									<input
										className="uppercase"
										name="text"
										placeholder="PIN"
										value={pin}
										onChange={(event) => setPin(event.target.value.toUpperCase())}
										disabled={isJoining}
									/>

									<button
										type="submit"
										disabled={isJoining || ongoingGame ? true : false || pin.length !== 4}
									>
										{isJoining ? "Joining..." : "Join"}
									</button>
								</div>
							</form>
						</div>
					)}
					
					<p className="main-p !mt-3">
						Create a new game and share the generated PIN code to your friends.
					</p>
					<button
						className="mt-2 sm:!mt-2"
						disabled={ongoingGame ? true : false}
						onClick={handleCreating}
					>
						Create
					</button>
				</div>
				
				<div className="main-div">
					<div className="flex flex-row items-center justify-between relative">
						<h2 className="-mt-1">Friends</h2>
						<BsPersonPlusFill 
							className="add-friend-icon !w-[24px] !h-[24px]" 
							onClick={() => {
								setIsFriends(true);
							}}
						/>
						<div className="sipcounter !right-4 !px-1.5 !py-0 !pr-1.5">
							{friendRequests && friendRequests?.length > 0 ? (
								<p className="text-center m-auto">{friendRequests?.length}</p>
							) : (
								<div></div>
							)}
						</div>
					</div>
					<div className="flex flex-row items-center justify-start gap-5 overflow-x-scroll p-0.5 pt-3 mt-1.5 border-t border-zinc-700">
						{friends && friends?.length > 0 ? (
							friends?.map(friend => (
								<div key={friend?.userId}>
									<div 
										className={`profile-pic-div-non-absolute relative ${friend?.online ? "ring-2 ring-green-600" : "ring-2 ring-red-600"}`}
										onClick={() => {
											setIsProfile(true);
											setProfileId(friend?.userId);
										}}
									>
										<div>
											{friend?.imageUrl ? (
												<Image 
													src={friend.imageUrl} 
													alt="Avatar" 
													fill
													className="object-cover"
												/>
											) : (
												<IoPerson className="profile-pic-icon" />
											)}

										</div>
									</div>

									{/* <p className="player-p !text-xs">
										{friend?.username || "Username"}
									</p> */}
								</div>
							))
						) : (
							<p className="text-zinc-600 text-sm py-3 italic">No friends :(</p>
						)}
					</div>
				</div>

				<div className="main-div mb-16">
					<h2 className="-mt-1">News and updates</h2>
					
					<p className="main-p mb-2!">
						Good news! There are now 56 different card patterns, colors and effects to be unlocked, one for each achievement (22 colors, 13 patterns, 14 effects + 7 effects from "One of Everything"-achievements). You can sync your achievements and get the new rewards by pressing the "sync"-button from the achievement list view in profile.
					</p>

					<div className="flex flex-col items-center justify-start h-[360px] overflow-y-auto border-t border-zinc-700 mt-1.5 sm:h-[350px]">
						<p className="main-p mt-0! border-0!">
							16.12.2026 - Added rewards for "clean drives"-achievements, added more random losing conditions.
						</p>
						<p className="main-p">
							15.12.2026 - Added two new game options: random losing condition & half the sips (you can probably guess what they do from their names), updated the layout of game lobby, added sent friend requests to friend request window, added "clean drives"-stat, updated stats view, modified some achievement requirements, fixed invites not declining.
						</p>
						<p className="main-p">
							14.12.2026 - Added a "One of Everything" achievement, updated achievement rewards, added friend profile window, added user search to friend request window.
						</p>
						<p className="main-p">
							13.12.2026 - Added game invites (invitation will be a toast notification that can be accepted by pressing on it), added an invitation option to game menu, added a friend request window to home screen.
						</p>
						<p className="main-p">
							12.12.2026 - Added friendships (open someones profile while in a game lobby and send them a friend request), added a friends section with an online indicator. (inviting friends coming soon!)
						</p>
						<p className="main-p">
							11.12.2026 - Modified achievement rewards (unlocked rewards can be seen in the achievement list window), added a preview of card faces to profile, added outlines to card ranks and suites (You're welcome Veeti!), updated card modification window, updated achievement colors (replaced wood with stone and made bronze the old wood color), added a burger menu to game lobby along with a kick button for game host.
						</p>
						<p className="main-p">
							10.12.2026 - Added your email under your username in profile, added a crown above the game host. 
						</p>
						<p className="main-p">
							2.10.2026 - Added achievements and driving record to profile when inspecting it, added animations to card revealing and playing, added card colors to tied and driving phases, made the emotes bigger, fixed the toast notification, changed some texts and buttons to card back color. 
						</p>
						<p className="main-p">
							30.9.2026 - Added achievements and rewards, added driving record stat, modified home screen and profile screen, optimized database calls, added card color customization (accessible from profile).
						</p>
						<p className="main-p">
							29.9.2026 - Added a password reset form into the sign in page, added a bug report list for everyone to see along with a voting system and a &quot;fixed&quot; checkmark for every report, added &quot;News and updates&quot;, modified profile page and home page. 
						</p>
						<p className="main-p">
							28.9.2026 - Added the ability to inspect anyones profile and their stats in game lobby.
						</p>
						<p className="main-p">
							25.9.2026 - Added emotes to driving, added a check to prevent players accessing games they are not a part of (Thank you Veeti!).
						</p>
						<p className="main-p">
							22.9.2026 - Added received sips to sip distribution screen, added emotes and updated in-game player cards, updated toast notification when receiving sips.
						</p>
					</div>
				</div>
			</div>

			{isFriends && (
				<div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
					<div className="main-div max-w-lg !p-2 relative">
						<h2 className="text-center pt-2 mb-4">Friend Requests</h2>

						<div className="settings-div">
							<IoSearchSharp 
								className="bug-icon" 
								onClick={() => setIsSearch(true)}
							/>
						</div>
						
						<div className="flex flex-col gap-6">
							<div className="flex flex-col gap-2 max-h-[80vh] overflow-y-auto mb-4">
								<p 
									className={`text-blue-500 text-center font-bold ${getCardColorTextClass(cards?.backColor)}`}
									style={cards?.backColor.startsWith("#") ? { color: cards.backColor } : undefined}
								>
									Received
								</p>

								{friendRequests && friendRequests?.length > 0 ? (
									friendRequests?.map(req => (
										<div key={req._id} className="player-div !p-2.5">
											<div className="flex items-center gap-3 relative">
												<div className="profile-pic-div-non-absolute relative">
													{req.sender?.imageUrl ? (
														<Image 
															src={req.sender.imageUrl} 
															alt="Avatar" 
															fill
															className="object-cover"
														/>
													) : (
														<IoPerson className="profile-pic-icon" />
													)}
												</div>
												
												<span className="player-p">
													{req.sender?.username ?? "Username"}
												</span>
											</div>
											
											<div className="flex items-center gap-3">
												<TbMailCheck 
													className="pending-icon" 
													onClick={() => {
														userId && acceptRequest({ userA: userId, userB: req.requestedBy });
													}}
												/>
											</div>
										</div>
									))
								) : (
									<p className="text-zinc-600 text-sm text-center py-5 italic">There are no friend requests for you at the moment.</p>
								)}
							</div>

							<div className="flex flex-col gap-2 max-h-[80vh] overflow-y-auto mb-4">
								<p 
									className={`text-blue-500 text-center font-bold ${getCardColorTextClass(cards?.backColor)}`}
									style={cards?.backColor.startsWith("#") ? { color: cards.backColor } : undefined}
								>
									Sent
								</p>

								{friendRequestsByMe && friendRequestsByMe?.length > 0 ? (
									friendRequestsByMe?.map(req => (
										<div key={req._id} className="player-div !p-2.5">
											<div className="flex items-center gap-3 relative">
												<div className="profile-pic-div-non-absolute relative">
													{req.recipient?.imageUrl ? (
														<Image 
															src={req.recipient.imageUrl} 
															alt="Avatar" 
															fill
															className="object-cover"
														/>
													) : (
														<IoPerson className="profile-pic-icon" />
													)}
												</div>
												
												<span className="player-p">
													{req.recipient?.username ?? "Username"}
												</span>
											</div>
											
											<div className="flex items-center gap-3">
												<IoTimeOutline className="pending-icon" />
											</div>
										</div>
									))
								) : (
									<p className="text-zinc-600 text-sm text-center py-5 italic">You have not sent any friend requests. <br/> Press the search icon to send.</p>
								)}
							</div>
						</div>

						<button
							onClick={() => setIsFriends(false)}
						>
							Close
						</button>
					</div>
				</div>
			)}

			{isSearch && (
				<div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
					<div className="main-div max-w-lg !p-2 relative">
						<h2 className="text-center pt-2 mb-4">Search Users</h2>

						<input
							type="text"
							placeholder="Username"
							className="mb-4 w-[200px] block mx-auto"
							value={searchText}
							onChange={(event) => setSearchText(event.target.value)}
						/>

						<div>
							{!username ? (
								<p className="text-zinc-600 text-sm text-center py-5 italic mb-4">Enter a username</p>
							) : searchResults === undefined ? (
								<p className="text-zinc-600 text-sm text-center py-5 italic mb-4">Searching...</p>
							) : searchResults?.length === 0 ? (
								<p className="text-zinc-600 text-sm text-center py-5 italic mb-4">There are no users with that name</p>
							) : (
								<div className="flex flex-col gap-2 max-h-[80vh] overflow-y-auto mb-4">
									{searchResults?.map(result => (
										<div key={result.userId} className="player-div !p-2.5">
											<div className="flex items-center gap-3 relative">
												<div className="profile-pic-div-non-absolute relative">
													{result?.imageUrl ? (
														<Image 
															src={result.imageUrl} 
															alt="Avatar" 
															fill
															className="object-cover"
														/>
													) : (
														<IoPerson className="profile-pic-icon" />
													)}
												</div>
												
												<span className="player-p !max-w-[200px]">
													{result?.username ?? "Username"}
												</span>
											</div>
											
											{friends?.find(friend => friend?.userId === result.userId) ? (
												<BsPersonCheckFill className="friends-icon" />
											) : friendRequests?.find(request => request.requestedBy === result.userId) ? (
												<TbMailCheck 
													className="pending-icon" 
													onClick={() => {
														userId && acceptRequest({ userA: userId, userB: result.userId });
													}}
												/>
											) : friendships?.some((friendship) => 
													friendship.status === "pending" && 
													friendship.requestedBy === userId && 
													(friendship.userA === result.userId || friendship.userB === result.userId)) ? (
												<IoTimeOutline className="pending-icon" />
											) : (
												<BsPersonPlusFill 
													className="add-friend-icon" 
													onClick={() => {
														userId && sendRequest({ userA: userId, userB: result.userId });
													}}
												/>
											)}
										</div>
									))}
								</div>
							)}
						</div>

						<button
							onClick={() => setIsSearch(false)}
						>
							Close
						</button>
					</div>
				</div>
			)}

			{isProfile && profileId && (
				<div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
					<div className="main-div max-w-md !p-2 relative sm:!p-3">
						<div className="player-name-div pt-1.25 !pb-3 px-2">
							<div className="profile-pic-div-non-absolute relative !w-[72px] !h-[72px]">
								{profileImageUrl ? (
									<Image 
										src={profileImageUrl} 
										alt="Avatar" 
										fill
										className="object-cover"
									/>
								) : (
									<IoPerson className="profile-pic-icon" />
								)}
							</div>
							<p className="player-p !text-xl px-4 !max-w-[300px]">
								{profilePlayer?.username || `Player X`}
							</p>
						</div>

						<div className="border-t border-zinc-700 py-2.5 mt-1 sm:py-4">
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
							<strong className="profile-stats-strong">{profileStats?.games?.toString() || 0}</strong>
						</div>

						<div className="profile-stats-div">
							<p className="profile-stats-p">LOSS%:</p>
							<strong className="profile-stats-strong">{profileStats ? ((profileStats.lostGames * 100) / (profileStats.games || 1)).toFixed(1) : 0}%</strong>
						</div>

						<div className="profile-stats-div">
							<p className="profile-stats-p">LOST GAMES:</p>
							<strong className="profile-stats-strong">{profileStats?.lostGames?.toString() || 0}</strong>
						</div>

						<div className="profile-stats-div">
							<p className="profile-stats-p">DRIVING SIPS:</p>
							<strong className="profile-stats-strong">{profileStats?.drivingSips?.toString() || 0}</strong>
						</div>

						<div className="profile-stats-div">
							<p className="profile-stats-p">SIPS GIVEN:</p>
							<strong className="profile-stats-strong">{profileStats?.given?.toString() || 0}</strong>
						</div>

						<div className="profile-stats-div">
							<p className="profile-stats-p">DRIVING RECORD:</p>
							<strong className="profile-stats-strong">{profileStats?.drivingRecord?.toString() || 0}</strong>
						</div>

						<div className="profile-stats-div">
							<p className="profile-stats-p">SIPS RECEIVED:</p>
							<strong className="profile-stats-strong">{profileStats?.received?.toString() || 0}</strong>
						</div>
						
						<div className="profile-stats-div">
							<p className="profile-stats-p">CLEAN DRIVES:</p>
							<strong className="profile-stats-strong">{profileStats?.cleanDrives?.toString() || 0}</strong>
						</div>
					</div>

						<button 
							onClick={async () => {
								setIsProfile(false);
								setProfileId(undefined);
							}}
						>
							Close
						</button>
					</div>
				</div>
			)}

			{isBugReportList && (
				<div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
					<div className="main-div max-w-xl !p-2 relative">
						<h2 className="text-center pt-2 mb-4">Bug Reports <br/> & Suggestions</h2>

						<div 
							className="settings-div"
							onClick={() => setIsBugReport(true)}
						>
							<IoSend className="bug-icon" />
						</div>
						
						<div className="flex flex-col items-center justify-start h-[70vh] overflow-y-auto border-t border-zinc-700 pt-0.5 mt-2.5">
							{reports ? (reports.map((report, idx) => (
								<div key={idx} className="flex flex-col items-top justify-between gap-2 p-2 w-full border-b border-zinc-800">
									<div className="flex flex-row items-center justify-start gap-2 mt-1">
										<div className="profile-pic-div-non-absolute relative">
											{users?.find(user => user._id === report.userId)?.imageUrl ? (
												<Image
													src={users?.find(user => user._id === report.userId)?.imageUrl || ""} 
													alt="Avatar" 
													fill
													className="object-cover"
												/>
											) : (
												<IoPerson className="profile-pic-icon" />
											)}
										</div>
										<p className="px-1.5 flex-1 text-lg sm:text-xl">{users?.find(user => user._id === report.userId)?.username}</p>
										<p className="text-zinc-400 font-medium text-sm sm:text-lg">
											{new Date(report._creationTime).toLocaleDateString()} <br /> 
											{new Date(report._creationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
										</p>
									</div>
									
									<p className="my-1">{report.text}</p>

									<div className="flex flex-row items-center justify-between mb-1">
										<div className="flex flex-row items-center justify-between gap-10">
											<div className="flex flex-row items-center justify-between gap-4 active:scale-[0.95]">
												<IoThumbsUpSharp 
													className={`thumbs-up-icon ${userId && report.details?.likes.includes(userId) ? "!text-green-600" : ""}`}
													onClick={() => userId && like({ userId, reportId: report._id })} 
												/>
												<p>{report.details?.likes.length || 0}</p>
											</div>

											<div className="flex flex-row items-center justify-between gap-4 active:scale-[0.95]">
												<IoThumbsDownSharp 
													className={`thumbs-down-icon ${userId && report.details?.dislikes.includes(userId) ? "!text-red-600" : ""}`} 
													onClick={() => userId && dislike({ userId, reportId: report._id })}
												/>
												<p>{report.details?.dislikes.length || 0}</p>
											</div>

										</div>
										{report.details?.fixed ? (
											<IoCheckbox 
												className="thumbs-up-icon mr-4 sm:mr-7 !text-green-600 active:scale-[0.95]" 
												onClick={() => userId && fixed({ userId, reportId: report._id })}
											/>
										) : (
											<IoCheckboxOutline 
												className="thumbs-up-icon mr-4 sm:mr-7 active:scale-[0.95]" 
												onClick={() => userId && fixed({ userId, reportId: report._id })}
											/>
										)}
									</div>
								</div>
							))) : (
								<p className="italic-text p-2">No bug reports or suggestions.</p>
							)}
						</div>

						<button
							onClick={() => setIsBugReportList(false)}
						>
							Close
						</button>
					</div>
				</div>
			)}

			{isBugReport && (
				<div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
					<div className="main-div max-w-lg !p-2 relative">
						<h2 className="text-center pt-2 mb-4">Write a new Bug <br/> Report or Suggestion</h2>

						<div className="back-arrow-div !m-0 !absolute top-4 left-4">
							<IoArrowBack className="back-arrow-icon" onClick={() => setIsBugReport(false)} />
						</div>
						
						<textarea 
							name="report" 
							id="reportText" 
							className="h-[200px] bg-zinc-100 text-black px-2.5 py-1.5 mt-1.5 mb-3 rounded-xl border border-zinc-200 outline-none transition-all w-full focus:ring-2 focus:ring-green-600 sm:px-4 sm:py-3"
							onChange={(event) => setText(event.target.value)}
						/>

						<button
							onClick={handleSend}
						>
							Send
						</button>
					</div>
				</div>
			)}
		</main>
	);
}