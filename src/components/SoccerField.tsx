import React, { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Card, CloseButton, Col, Container, ListGroup, Row, Spinner, Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import SoccerLineUp, { type Team } from 'react-soccer-lineup';
import Breadcrumbs from './Breadcrumbs';
import { getUserID } from "../util/userId";

type Player = {
    id: number;
    name: string;
    number: number;
    photo: string;
    grid: string;
    isAlreadyUsed: boolean;
};

type Substitution = {
    playerIn: Player;
    playerOut: Player;
}

type PlayerVote = {
    player: Player;
    votes: number;
}
type SubstitutionVote = {
    substitution: Substitution;
    votes: number;
}

type StatsData = {
    mostRequestedPlayersOut: Array<PlayerVote>;
    mostRequestedPlayersIn: Array<PlayerVote>;
    mostRequestedSubstitutions: Array<SubstitutionVote>;
}





function SoccerField({ baseURL }: { baseURL?: string; }) {
    const { leagueId, teamId, fixtureId } = useParams();

    const [mappedTeam, setHomeTeam] = useState<Team | null>(null);
    // const mappedTeamRef = useRef<Team | null>(null);

    // const [substitutes, setSubstitutes] = useState<any[]>([]);

    // const [substitutesToShow, setSubstitutesToShow] = useState<Array<Player>>([]);
    // const [userSubstitutions, setUserSubstitutions] = useState<Array<Player>>([]);
    // const [playersInStats, setPlayersInStats] = useState<Array<Player>>([]);

    // // const [awayTeam, setAwayTeam] = useState<Team | null>(null);
    const [loading, setLoading] = useState(true);


    // const [activeSubOutNumber, setActiveSubOutNumber] = useState<null | number>(null);

    // const [statsData, setStatsData] = useState<any>(null);

    // // const [playersData, setPlayersData] = useState<Array<any>>([]);

    // const [playerInOut, setPlayerInOut] = useState<Array<any>>([]);
    // // const playerInOutRef = useRef<Array<any>>([]);

    const teamDataRef = useRef<any>(null);
    const startingXIRef = useRef<Array<Player>>([]);
    const playersDataRef = useRef<Array<Player>>([]);
    const substitutesRef = useRef<Array<Player>>([]);


    const mappedTeamBackup = useRef<Team | null>(null);
    // const userRequestedSubsDataRef = useRef<Array<any>>([]);

    const [substitutesToShow, setSubstitutesToShow] = useState<Array<Player>>([]);
    const [userSubstitutions, setUserSubstitions] = useState<Array<Substitution>>([]);
    const [statsData, setStatsData] = useState<StatsData | null>(null);
    const [activeSubInNumber, setActiveSubInNumber] = useState<null | number>(null);
    const [activeSubOutNumber, setActiveSubOutNumber] = useState<null | number>(null);


    const activeSubOutNumberRef = useRef<null | number>(null);
    const activeSubInNumberRef = useRef<null | number>(null);

    useEffect(() => {
        activeSubInNumberRef.current = activeSubInNumber;
        activeSubOutNumberRef.current = activeSubOutNumber;
    }, [activeSubInNumber, activeSubOutNumber]);

    // useEffect(() => {
    //     mappedTeamRef.current = mappedTeam;
    //     activeSubInNumberRef.current = activeSubInNumber;
    //     activeSubOutNumberRef.current = activeSubOutNumber;
    //     //     // playersOutRef.current = playersOut;
    //     substitutesRef.current = substitutes;
    //     //     // playerInOutRef.current = playerInOut;
    //     //     playersDataRef.current = playersData;
    // }, [substitutes, activeSubInNumber, activeSubOutNumber, mappedTeam]);

    const [alertText, setAlertText] = useState('');
    const [alertVariant, setAlertVariant] = useState<'success' | 'danger'>('success');
    useEffect(() => {
        if (alertText) {
            const timer = setTimeout(() => setAlertText(''), 5000);
            return () => clearTimeout(timer);
        }
    }, [alertText]);

    useEffect(() => {
        if (!loading) {
            setLoading(true);
        }
        // Example API URLs (replace with your actual endpoints)
        const userID = getUserID();

        const fetchTeams = async () => {
            try {
                const [lineups, fixture, team, players, userRequestedSubs] = await Promise.all([
                    fetch(`${baseURL}/fixtures/${fixtureId}/lineups`),
                    fetch(`${baseURL}/fixtures/${fixtureId}`),
                    fetch(`${baseURL}/teams/${teamId}`),
                    fetch(`${baseURL}/teams/${teamId}/players`),
                    fetch(`${baseURL}/fixtures/${fixtureId}/substitutions/userRequestedSubstitutions?requestedById=${userID}`),
                ]);
                const [lineupData, fixtureData, teamData, playersData, userRequestedSubsData] = await Promise.all([
                    lineups.json(),
                    fixture.json(),
                    team.json(),
                    players.json(),
                    userRequestedSubs.json()
                ]);
                const teamLineupData = fixtureData.homeTeamId == teamId ? lineupData.home : (fixtureData.awayTeamId == teamId ? lineupData.away : undefined);
                // userRequestedSubsDataRef.current = userRequestedSubsData;
                substitutesRef.current = teamLineupData.substitutes.map((sub: Player) => {
                    sub.photo = baseURL + '/teams/' + teamId + '/players/' + sub.id + '/photo';
                    sub.isAlreadyUsed = false;
                    return sub;
                });

                startingXIRef.current = teamLineupData.startingXI.map((player: Player) => {
                    player.photo = baseURL + '/teams/' + teamId + '/players/' + player.id + '/photo';
                    return player;
                });


                playersDataRef.current = playersData;
                // setSubstitutes(substitutesWithPhotos);
                setSubstitutesToShow(substitutesRef.current);
                const teamColors = await extractLogoColors(teamData.logo);
                teamDataRef.current = { ...teamData, colors: teamColors };
                initializeBoard();
                applyUserRequestedSubs(userRequestedSubsData);
            } catch (error) {
                console.error('Error loading teams:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTeams();
    }, [fixtureId, teamId, baseURL]);


    useEffect(() => {
        const fetchStatsData = async () => {
            try {
                const response = await fetch(`${baseURL}/fixtures/${fixtureId}/stats`);
                const result = await response.json();
                // console.log(result);

                // setStatsData(result);
                const allPlayers = [...startingXIRef.current, ...substitutesRef.current];
                if (allPlayers.length === 0) {
                    console.warn("No players found in starting XI or substitutes.");
                    return;
                }
                const mostRequestedPlayersOut: Array<PlayerVote> = result.mostRequestedPlayersOut.map((item: any) => {
                    const playerInfo = allPlayers.find(p => p.id === item.playerOutId);
                    if (!playerInfo) {
                        return null;
                    }
                    return {
                        player: playerInfo!,
                        votes: item.votesForPlayer
                    }
                }).filter((item: PlayerVote) => item !== null).sort((a: PlayerVote, b: PlayerVote) => b!.votes - a!.votes);
                const mostRequestedPlayersIn: Array<PlayerVote> = result.mostRequestedPlayersIn.map((item: any) => {
                    const playerInfo = allPlayers.find(p => p.id === item.playerInId);
                    if (!playerInfo) {
                        return null;
                    }
                    return {
                        player: playerInfo!,
                        votes: item.votesForPlayer
                    }
                }).filter((item: PlayerVote) => item !== null).sort((a: PlayerVote, b: PlayerVote) => b!.votes - a!.votes);
                const mostRequestedSubstitutions: Array<SubstitutionVote> = result.mostRequestedSubs.map((item: any) => {
                    const playerOutInfo = allPlayers.find(p => p.id === item.playerOutId);
                    const playerInInfo = allPlayers.find(p => p.id === item.playerInId);
                    if (!playerOutInfo || !playerInInfo) {
                        return null;
                    }
                    return {
                        substitution: {
                            playerOut: playerOutInfo!,
                            playerIn: playerInInfo!
                        },
                        votes: item.votesForSubstitution
                    }
                }).filter((item: SubstitutionVote) => item !== null).sort((a: SubstitutionVote, b: SubstitutionVote) => b!.votes - a!.votes);
                setStatsData({
                    mostRequestedPlayersOut,
                    mostRequestedPlayersIn,
                    mostRequestedSubstitutions
                });

            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        // Fetch immediately once
        fetchStatsData();

        // Set up interval to fetch every 5 seconds
        const intervalId = setInterval(fetchStatsData, 10000);

        // Clean up the interval on unmount
        return () => clearInterval(intervalId);
    }, [fixtureId, teamId, baseURL, startingXIRef.current, substitutesRef.current]);


    const applyUserRequestedSubs = (userRequestedSubsData: Array<any>) => {
        // console.log("Applying User Requested Subs...");
        // console.log(userRequestedSubsData);
        // return;
        // console.log(userRequestedSubsDataRef.current);
        // console.log(substitutesRef.current);
        // console.log(startingXIRef.current);
        if (!userRequestedSubsData) return;
        const substitutionsToApply: Array<Substitution> = [];
        for (const sub of userRequestedSubsData) {
            const playerIn = substitutesRef.current.find(p => p.id === sub.playerInId);
            const playerOut = startingXIRef.current.find(p => p.id === sub.playerOutId);
            // console.log("perform requested sub",playerInId, playerOutId);
            if (!playerIn || !playerOut) {
                console.error("Invalid players for user requested substitution:", playerIn, playerOut);
                continue;
            }
            substitutionsToApply.push({ playerIn: playerIn!, playerOut: playerOut! });
        }
        performSubstitutions(substitutionsToApply);
    }

    const initializeBoard = () => {
        // console.log("Initializing Board...");
        // console.log("Starting XI:", startingXI);
        // console.log("Substitutes:", substitutes);
        // console.log("Team Data:", teamData);
        // console.log("Players Data:", playersData);
        // startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 5).length > 0;
        const uniquePositions = new Set<string>();
        startingXIRef.current.map(p => {
            if (!uniquePositions.has(p.grid.split(':')[0])) {
                uniquePositions.add(p.grid.split(':')[0]);
            }
        })
        const count = uniquePositions.size;
        console.log("Mapping to formation with count:", count);

        const style = {
            color: teamDataRef.current.colors[0],
            borderColor: teamDataRef.current.colors[1],
            numberColor: teamDataRef.current.colors[1],
            nameBackgroundColor: '#ffffff',
            nameColor: '#000000',
        }
        let mappedTeam: Team;
        if (count == 4) {
            mappedTeam = {
                squad: {
                    gk: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 1).map((p: any) => ({ number: p.number, name: p.name, offset: { x: -25, y: 0 }, onClick: () => subOut(p) }))[0],
                    df: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 2).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: -25, y: 0 }, onClick: () => subOut(p) })),
                    cm: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 3).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: 10, y: 0 }, onClick: () => subOut(p) })),
                    fw: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 4).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: 50, y: 0 }, onClick: () => subOut(p) })),
                },
                style: style
            };
        }
        else if (count == 5) {
            mappedTeam = {
                squad: {
                    gk: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 1).map((p: any) => ({ number: p.number, name: p.name, offset: { x: -25, y: 0 }, onClick: () => subOut(p) }))[0],
                    df: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 2).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: -25, y: 0 }, onClick: () => subOut(p) })),
                    cm: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 3).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: 10, y: 0 }, onClick: () => subOut(p) })),
                    cam: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 4).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: 50, y: 0 }, onClick: () => subOut(p) })),
                    fw: startingXIRef.current.filter((p: any) => p.grid.split(':')[0] == 5).sort((a: any, b: any) => b.grid.split(':')[1] - a.grid.split(':')[1]).map((p: any) => ({ number: p.number, name: p.name, offset: { x: 70, y: 0 }, onClick: () => subOut(p) })),
                },
                style: style
            }
        }
        else {
            mappedTeam = {} as Team;
        }                    
        setHomeTeam(mappedTeam);
    }

    const subIn = (player: any) => {
        console.log(`Substituting in player with substitute ${player.number}`);
        setActiveSubInNumber(player.number);

        const subOutPlayer: Player | undefined = startingXIRef.current.find(p => p.number === activeSubOutNumberRef.current);
        if (activeSubOutNumberRef.current !== null && subOutPlayer) {
            performSubstitutionAPICall(player, subOutPlayer);
            return;
        }
    }

    const subOut = (player: any) => {
        console.log(`Substituting out player with number ${player.number}`);
        setActiveSubOutNumber(player.number);
        // activeSubOutNumberRef.current = player.number;

        // console.log("Active Sub In Number:", activeSubInNumberRef.current);
        const subInPlayer: Player | undefined = substitutesRef.current.find(sub => sub.number === activeSubInNumberRef.current);

        if (activeSubInNumberRef.current !== null && subInPlayer) {
            performSubstitutionAPICall(subInPlayer, player);
            return;
        }

        else {
            // mappedTeamBackup.current = mappedTeamRef.current;
            mappedTeamBackup.current = mappedTeam;
            initializeBoard();
        }
    }

    const substitutionDataManipulation = (substitution: Substitution, isUndo: boolean = false) => {
        const { playerIn, playerOut } = substitution;
        // console.log(substitution);
        startingXIRef.current = startingXIRef.current.filter(p => p.number !== playerOut.number)
        if (!startingXIRef.current.find(p => p.number === playerIn.number)) {
            startingXIRef.current.push({
                ...playerIn,
                grid: playerOut.grid ? playerOut.grid : playerIn.grid, // You might want to set the correct grid position here
                isAlreadyUsed: false
            });
        }
        if (!isUndo) {
            playerOut.isAlreadyUsed = true;
        }
        substitutesRef.current = substitutesRef.current.filter(sub => sub.number !== playerIn.number);
        substitutesRef.current.push(playerOut);

        // let newSubstitutes = substitutesRef.current.filter(sub => sub.number !== playerIn.number);
        // newSubstitutes.push(playerOut);
        // substitutesRef.current = newSubstitutes;
        return;

    }
    const makeSubstitutions = (substitutions: Array<Substitution>, isUndo: boolean) => {
        // console.log("Performing Substitution:");
        // console.log("Substitutions:", substitutions);
        substitutions.forEach(substitution => {
            substitutionDataManipulation(substitution, isUndo);
        });
        // console.log("Updated Starting XI:", startingXIRef.current);
        // console.log("Updated Substitutes:", substitutesRef.current);
        // console.log("Updated User Subs:", userSubstitutions);
        setUserSubstitions(prev => {
            //find if the substitution already exists (to avoid duplicates in applyUserRequestedSubs)
            const currentSubs = [...prev];
            substitutions.forEach(substitution => {
                const existingIndex = currentSubs.findIndex(s =>
                    s.playerIn.id === substitution.playerIn.id && s.playerOut.id === substitution.playerOut.id
                );
                if (!isUndo) {
                    if (existingIndex === -1)
                        currentSubs.push(substitution);
                }
                else {
                    currentSubs.splice(existingIndex, 1);
                }
            });
            return currentSubs;
        });

        setSubstitutesToShow(substitutesRef.current);
        initializeBoard();
    }

    const performSubstitution = (substitution: Substitution) => {
        performSubstitutions([substitution]);
    }

    const performSubstitutions = (substitutions: Array<Substitution>) => {
        makeSubstitutions(substitutions, false);
    }
    const performUndoSubstitution = (substitution: Substitution) => {
        const undoSub: Substitution = { playerIn: substitution.playerOut, playerOut: substitution.playerIn };
        makeSubstitutions([undoSub], true);
    }

    const performSubstitutionAPICall = async (playerIn: Player, playerOut: Player) => {
        if (!loading) {
            setLoading(true);
        }
        setActiveSubInNumber(null);
        setActiveSubOutNumber(null);
        try {
            const response = await fetch(`${baseURL}/fixtures/${fixtureId}/substitutions/request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    substitutions: [
                        {
                            playerInId: playerIn.id,
                            playerOutId: playerOut.id,
                            teamId: teamId
                        }
                    ],
                    requestedById: getUserID()
                }),
            });
            const data = await response.json();
            console.log(data);
            if (!response.ok) {
                if (response.status === 422 && data) {
                    let errorMessage = '';
                    for (const errorKey in data.errors) {
                        errorMessage = data.errors[errorKey][0];
                        break;
                    }
                    setAlertVariant('danger');
                    setAlertText(errorMessage);
                    cancelSub();
                    return;
                }
                else {
                    setAlertVariant('danger');
                    setAlertText('Error performing substitution . Please try again.');
                    cancelSub();
                    throw new Error('Failed to perform substitution');
                }
            }
            setAlertVariant('success');
            setAlertText('Substitution performed successfully!');
            performSubstitution({ playerIn, playerOut });

        } catch (error) {
            setAlertVariant('danger');
            setAlertText('Error performing substitution. Please try again.');
            cancelSub();
            // console.error('Error performing substitution:', error);
        }
        finally {
            setLoading(false);
        }
    }

    const performUndoSubstitutionAPICall = async (playerIn: Player, playerOut: Player) => {
        if (!loading) {
            setLoading(true);
        }
        try {
            const response = await fetch(`${baseURL}/fixtures/${fixtureId}/substitutions/request`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    substitutions: [
                        {
                            playerInId: playerIn.id,
                            playerOutId: playerOut.id,
                            teamId: teamId
                        }
                    ],
                    requestedById: getUserID()
                }),
            });
            const data = await response.json();
            // console.log(data);
            // console.log(response.ok);
            if (!response.ok) {

                setAlertVariant('danger');
                setAlertText('Error undoing substitution . Please try again.');
                throw new Error('Failed to undo substitution');

            }
            setAlertVariant('success');
            setAlertText('Substitution undone successfully!');
            performUndoSubstitution({ playerIn, playerOut });

        } catch (error) {
            console.log(error)
            setAlertVariant('danger');
            setAlertText('Error undoing substitution. Please try again.');
            // console.error('Error performing substitution:', error);
        }
        finally {
            setLoading(false);
        }
    }

    const cancelSub = () => {
        console.log("Cancelling Substitution...");
        setActiveSubInNumber(null);
        setActiveSubOutNumber(null);
        // activeSubInNumberRef.current = null;
        // activeSubOutNumberRef.current = null;
        if (mappedTeamBackup.current) {
            setHomeTeam(mappedTeamBackup.current);
            mappedTeamBackup.current = null;
        }
    }


    // if (loading) return <div>Loading lineup...</div>;
    // if (!homeTeam || !awayTeam) return <div>Failed to load team data.</div>;

    return (

        <Container fluid style={{ maxWidth: '95vh', height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {(activeSubInNumber !== null || activeSubOutNumber !== null) && (
                <div className="floating-cancel-button show">
                    <Button variant="danger" onClick={cancelSub}>
                        ✕
                    </Button>
                </div>
            )}
            <Row className="justify-content-center">
                <Breadcrumbs items={[
                    { label: "Home", path: "/leagues" },
                    { label: "League", path: "/leagues/" + leagueId },
                    { label: "Match", path: "/leagues/" + leagueId + "/fixtures/" + fixtureId + "/teams/" + teamId },
                ]} />
            </Row>
            <Row className="justify-content-center">
                <Col
                    style={{ position: "relative" }}
                >
                    {/* Original Component (still visible under overlay) */}
                    <div className={activeSubOutNumber !== null ? "disabled-card" : ""}
                    >
                        <SoccerLineUp
                            size="responsive"
                            color="#327D61"
                            pattern="squares"
                            homeTeam={mappedTeam!}
                        />
                    </div>

                    {/* Overlay Bootstrap Card */}
                    {activeSubOutNumber !== null && (
                        <div className="selected-player-out ">
                            <Card
                                className="sub-card active d-flex flex-column sub-card-selected"
                            >
                                <div className="image-wrapper">
                                    <Card.Img
                                        variant="top"
                                        src={startingXIRef.current.find((player) => player.number === activeSubOutNumber)?.photo}
                                        alt={startingXIRef.current.find((player) => player.number === activeSubOutNumber)?.name}
                                    />
                                </div>
                                <Card.Body className="text-center p-2 mt-auto">
                                    <Card.Title className="fw-semibold mb-1 fs-6">
                                        {startingXIRef.current.find((player) => player.number === activeSubOutNumber)?.name}
                                    </Card.Title>
                                    <Card.Text className="text-muted small">
                                        #{startingXIRef.current.find((player) => player.number === activeSubOutNumber)?.number}
                                    </Card.Text>
                                </Card.Body>
                            </Card>
                        </div>
                    )}

                    {/* Semi-transparent backdrop for dimming */}
                    {activeSubOutNumber !== null && (
                        <div
                            style={{
                                position: "absolute",
                                inset: 0,
                                background: "rgba(0,0,0,0.4)",  // dimming effect
                                zIndex: 10,
                                pointerEvents: "none", // allow clicks to pass through to the card overlay
                            }}
                        />
                    )}
                </Col>
            </Row>

            <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', paddingTop: '1rem' }}>
                <Tabs
                    id="justify-tab-match"
                    className="mb-3 custom-tabs"
                    justify
                >
                    <Tab eventKey="substitutes" title="Substitutes">
                        <Row className="justify-content-center g-2 g-md-3">
                            {substitutesToShow.map((substitute: Player) => {
                                // const isAlreadyUsed = playerInOut.some(
                                //     (pair) => pair.playerOut.number === substitute.number
                                // );
                                // const countPlayersOut = playerInOut.length;
                                const currentSelected = activeSubInNumber === substitute.number;
                                const isDisabled = (activeSubInNumber !== null && activeSubInNumber !== substitute.number) ||
                                    substitute.isAlreadyUsed || userSubstitutions.length === 5;

                                return (
                                    <Col xs={4} sm={4} md={3} lg={2} key={substitute.id}>
                                        <Card
                                            onClick={() => !isDisabled && subIn(substitute)}
                                            className={`sub-card ${isDisabled ? "disabled" : currentSelected ? "active sub-card-selected" : "active"} h-100 d-flex flex-column`}
                                        >
                                            <div className="image-wrapper">
                                                <Card.Img
                                                    variant="top"
                                                    src={substitute.photo}
                                                    alt={substitute.name}
                                                />
                                            </div>
                                            <Card.Body className="text-center p-2 mt-auto">
                                                <Card.Title className="fw-semibold mb-1 fs-6">
                                                    {substitute.name}
                                                </Card.Title>
                                                <Card.Text className="text-muted small">
                                                    #{substitute.number}
                                                </Card.Text>
                                            </Card.Body>
                                        </Card>
                                    </Col>

                                );
                            })}
                        </Row>
                    </Tab>
                    <Tab eventKey="userSubs" title="My Substitutions">
                        <Row className="justify-content-center">
                            {userSubstitutions.map((substitution: Substitution, index) => (
                                <Col xs={12} md={10} lg={8} key={index}>
                                    <div
                                        className="p-4 mb-5 rounded shadow-sm bg-dark-subtle border border-2 border-danger-subtle"
                                        style={{
                                            borderRadius: '1rem',
                                        }}
                                    >
                                        <h5 className="text-center fw-bold mb-4 text-danger">
                                            Substitution #{index + 1}
                                        </h5>

                                        {/* Substitution In */}
                                        <div className="d-flex justify-content-center mb-4 gap-3">
                                            <Card className="shadow-sm border-0 text-center" style={{ width: '18rem' }}>
                                                <Card.Body>
                                                    <Card.Img
                                                        variant="top"
                                                        src={substitution.playerIn.photo}
                                                        className="rounded-circle mx-auto mb-3 border border-success border-3"
                                                        style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                                                    />
                                                    <Card.Text className="mb-0">
                                                        <span className="text-success fw-semibold">Substituted In:</span>
                                                        <br />
                                                        <strong>{substitution.playerIn.name}</strong>{' '}
                                                        <span className="text-secondary">#{substitution.playerIn.number}</span>
                                                    </Card.Text>
                                                </Card.Body>
                                            </Card>
                                            {/* </div> */}

                                            {/* Substitution Out */}
                                            {/* <div className="d-flex justify-content-center mb-4"> */}
                                            <Card className="shadow-sm border-0 text-center" style={{ width: '18rem' }}>
                                                <Card.Body>
                                                    <Card.Img
                                                        variant="top"
                                                        src={substitution.playerOut.photo}
                                                        className="rounded-circle mx-auto mb-3 border border-danger border-3"
                                                        style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                                                    />
                                                    <Card.Text className="mb-0">
                                                        <span className="text-danger fw-semibold">Substituted Out:</span>
                                                        <br />
                                                        <strong>{substitution.playerOut.name}</strong>{' '}
                                                        <span className="text-secondary">#{substitution.playerOut.number}</span>
                                                    </Card.Text>
                                                </Card.Body>
                                            </Card>
                                        </div>

                                        {/* Undo Button */}
                                        <div className="d-flex justify-content-center">
                                            <Button
                                                variant="danger"
                                                size="lg"
                                                className="px-5 py-3 fw-bold shadow rounded-pill"
                                                onClick={() => performUndoSubstitutionAPICall(substitution.playerIn, substitution.playerOut)}
                                            >
                                                Undo Substitution
                                            </Button>
                                        </div>
                                    </div>
                                </Col>
                            ))}
                        </Row>
                    </Tab>
                    <Tab eventKey="stats" title="Stats">
                        <Tabs id="justify-tab-stats" className="mb-3 custom-tabs" justify>
                            <Tab eventKey="playerOutStats" title="Players Out Stats">
                                <Container className="d-flex justify-content-center">
                                    <Col xs={12} md={6} lg={5} className="p-3">
                                        <ListGroup as="ol" className="shadow-sm rounded" variant="flush">
                                            {statsData &&
                                                statsData.mostRequestedPlayersOut.map(
                                                    (vote: PlayerVote, index: number) => (
                                                        <ListGroup.Item
                                                            as="li"
                                                            key={vote.player.id}
                                                            className="d-flex align-items-center justify-content-between mb-2"
                                                        >
                                                            <div className="d-flex align-items-center">
                                                                <Card className="me-3 border-0" style={{ width: '70px' }}>
                                                                    <Card.Img
                                                                        src={vote.player.photo}
                                                                        className="img-fluid rounded"
                                                                        style={{
                                                                            height: '70px',
                                                                            objectFit: 'cover',
                                                                            width: '70px'
                                                                        }}
                                                                    />
                                                                </Card>
                                                                <div className="fw-semibold">
                                                                    #{vote.player.number} – {vote.player.name}
                                                                </div>
                                                            </div>

                                                            <Badge
                                                                bg={
                                                                    index === 0
                                                                        ? 'danger'
                                                                        : index === 1
                                                                            ? 'warning'
                                                                            : 'info'
                                                                }
                                                                pill
                                                                className="fs-6"
                                                            >
                                                                {vote.votes}
                                                            </Badge>
                                                        </ListGroup.Item>
                                                    )
                                                )}
                                        </ListGroup>
                                    </Col>
                                </Container>
                            </Tab>

                            <Tab eventKey="playerInStats" title="Player In Stats">
                                <Container className="d-flex justify-content-center">
                                    <Col xs={12} md={6} lg={5} className="p-3">
                                        <ListGroup as="ol" className="shadow-sm rounded" variant="flush">
                                            {statsData &&
                                                statsData.mostRequestedPlayersIn.map(
                                                    (vote: PlayerVote, index: number) => (
                                                        <ListGroup.Item
                                                            as="li"
                                                            key={vote.player.id}
                                                            className="d-flex align-items-center justify-content-between mb-2"
                                                        >
                                                            <div className="d-flex align-items-center">
                                                                <Card className="me-3 border-0" style={{ width: '70px' }}>
                                                                    <Card.Img
                                                                        src={vote.player.photo}
                                                                        className="img-fluid rounded"
                                                                        style={{
                                                                            height: '70px',
                                                                            objectFit: 'cover',
                                                                            width: '70px'
                                                                        }}
                                                                    />
                                                                </Card>
                                                                <div className="fw-semibold">
                                                                    #{vote.player.number} – {vote.player.name}
                                                                </div>
                                                            </div>

                                                            <Badge
                                                                bg={
                                                                    index === 0
                                                                        ? 'danger'
                                                                        : index === 1
                                                                            ? 'warning'
                                                                            : 'info'
                                                                }
                                                                pill
                                                                className="fs-6"
                                                            >
                                                                {vote.votes}
                                                            </Badge>
                                                        </ListGroup.Item>
                                                    )
                                                )}
                                        </ListGroup>
                                    </Col>
                                </Container>
                            </Tab>
                            <Tab eventKey="teamStats" title="Substitutions Stats">
                                <Container className="d-flex justify-content-center">
                                    <Col xs={12} md={10} lg={8} className="p-3">
                                        <ListGroup as="ol" className="shadow-sm rounded" variant="flush">
                                            {statsData &&
                                                statsData.mostRequestedSubstitutions.map(
                                                    (vote: SubstitutionVote, index: number) => (
                                                        <ListGroup.Item
                                                            as="li"
                                                            key={`${vote.substitution.playerIn.id}-${vote.substitution.playerOut.id}`}
                                                            className="mb-3 p-3"
                                                        >
                                                            <Container fluid className="p-0">
                                                                <Row className="align-items-center text-center text-md-start">
                                                                    {/* Player Out */}
                                                                    <Col xs={6} sm={4} md={4} className="mb-3 mb-md-0 d-flex flex-column align-items-center">
                                                                        <Card className="border-0" style={{ width: '60px', height: '60px' }}>
                                                                            <Card.Img
                                                                                src={vote.substitution.playerOut.photo}
                                                                                className="img-fluid rounded"
                                                                                style={{ height: '60px', objectFit: 'cover' }}
                                                                            />
                                                                        </Card>
                                                                        <div className="mt-2 text-center">
                                                                            <div className="text-muted small">Out</div>
                                                                            <div className="fw-semibold">
                                                                                #{vote.substitution.playerOut.number} – {vote.substitution.playerOut.name}
                                                                            </div>
                                                                        </div>
                                                                    </Col>

                                                                    {/* Arrow */}
                                                                    <Col xs={0} sm={1} className="d-none d-sm-flex justify-content-center fs-4 text-primary">
                                                                        →
                                                                    </Col>

                                                                    {/* Player In */}
                                                                    <Col xs={6} sm={4} md={4} className="mb-3 mb-md-0 d-flex flex-column align-items-center">
                                                                        <Card className="border-0" style={{ width: '60px', height: '60px' }}>
                                                                            <Card.Img
                                                                                src={vote.substitution.playerIn.photo}
                                                                                className="img-fluid rounded"
                                                                                style={{ height: '60px', objectFit: 'cover' }}
                                                                            />
                                                                        </Card>
                                                                        <div className="mt-2 text-center">
                                                                            <div className="text-muted small">In</div>
                                                                            <div className="fw-semibold">
                                                                                #{vote.substitution.playerIn.number} – {vote.substitution.playerIn.name}
                                                                            </div>
                                                                        </div>
                                                                    </Col>

                                                                    {/* Votes Badge */}
                                                                    <Col xs={12} sm={3} md={2} className="mt-2 mt-sm-0 d-flex justify-content-center justify-content-sm-end">
                                                                        <Badge
                                                                            bg={index === 0 ? 'danger' : index === 1 ? 'warning' : 'info'}
                                                                            pill
                                                                            className="fs-6"
                                                                        >
                                                                            {vote.votes}
                                                                        </Badge>
                                                                    </Col>
                                                                </Row>
                                                            </Container>
                                                        </ListGroup.Item>
                                                    )
                                                )}
                                        </ListGroup>
                                    </Col>
                                </Container>
                            </Tab>




                        </Tabs>

                    </Tab>

                </Tabs>
            </div>

            {/* Full-screen spinner */}
            {loading && (
                <div className="loading-overlay">
                    <Spinner
                        animation="border"
                        role="status"
                        className='loadingSpinner'
                    >
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                </div>
            )}
            {alertText && (
                <div className='alertWrapper'>
                    <Alert variant={alertVariant}>
                        {alertText}
                    </Alert>
                </div>
            )}
        </Container >
    );
}

const extractLogoColors = async (logoUrl: string): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';

        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                if (!ctx) {
                    reject(new Error('Could not get canvas context'));
                    return;
                }

                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const pixels = imageData.data;

                // Helper function to check if colors are similar
                const areSimilar = (color1: number[], color2: number[], threshold: number = 40): boolean => {
                    const [r1, g1, b1] = color1;
                    const [r2, g2, b2] = color2;
                    return Math.abs(r1 - r2) < threshold &&
                        Math.abs(g1 - g2) < threshold &&
                        Math.abs(b1 - b2) < threshold;
                };

                // Color frequency map
                const colorMap = new Map<string, { rgb: number[], count: number }>();

                // Sample every 5th pixel for performance
                for (let i = 0; i < pixels.length; i += 20) {
                    const r = pixels[i];
                    const g = pixels[i + 1];
                    const b = pixels[i + 2];
                    const a = pixels[i + 3];

                    // Skip transparent or very light pixels
                    if (a < 128 || (r > 240 && g > 240 && b > 240)) continue;

                    const color = `${r},${g},${b}`;
                    const existing = colorMap.get(color);
                    if (existing) {
                        existing.count++;
                    } else {
                        colorMap.set(color, { rgb: [r, g, b], count: 1 });
                    }
                }

                // Group similar colors
                const colorGroups: { representative: number[], totalCount: number }[] = [];

                for (const [, { rgb, count }] of colorMap.entries()) {
                    let foundGroup = false;

                    for (const group of colorGroups) {
                        if (areSimilar(rgb, group.representative)) {
                            group.totalCount += count;
                            foundGroup = true;
                            break;
                        }
                    }

                    if (!foundGroup) {
                        colorGroups.push({ representative: rgb, totalCount: count });
                    }
                }

                // Sort by frequency and get top distinct colors
                const sortedColors = colorGroups
                    .sort((a, b) => b.totalCount - a.totalCount)
                    .slice(0, 5) // Get top 5 to ensure we have distinct colors
                    .map(group => group.representative);

                // Select 2 most distinct colors
                const selectedColors: number[][] = [];

                if (sortedColors.length > 0) {
                    selectedColors.push(sortedColors[0]); // Add most common color

                    // Find second color that's distinct from the first
                    for (let i = 1; i < sortedColors.length; i++) {
                        if (!areSimilar(sortedColors[i], selectedColors[0], 60)) {
                            selectedColors.push(sortedColors[i]);
                            break;
                        }
                    }

                    // If no distinct second color found, use a contrasting color
                    if (selectedColors.length === 1) {
                        selectedColors.push([102, 102, 102]); // Default gray
                    }
                }

                const hexColors = selectedColors.map(([r, g, b]) =>
                    `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}`
                );

                resolve(hexColors.length >= 2 ? hexColors : [...hexColors, '#666666']);
            } catch (error) {
                reject(error);
            }
        };

        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = logoUrl;
    });
};

export default SoccerField;
