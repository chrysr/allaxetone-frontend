import ListGroup from 'react-bootstrap/ListGroup';
import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import Image from 'react-bootstrap/Image';
import { Card, Col, Container, Row } from 'react-bootstrap';



function LeagueListing({ baseURL }: { baseURL?: string; }) {
    // function handleLeagueSelection(leagueId: number) {
    //     console.log("Selected league ID:", leagueId);
    //     navigate(`/leagues/${leagueId}`);
    // }
    // const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [leaguesData, setLeaguesData] = useState<any[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        // Example API URLs (replace with your actual endpoints)
        const fetchLeagues = async () => {
            try {
                const [leagues] = await Promise.all([
                    fetch(`${baseURL}/leagues`),

                ]);

                const [leaguesData] = await Promise.all([
                    leagues.json(),
                ]);

                // console.log(leaguesData);
                setLeaguesData(leaguesData);

            } catch (error) {
                console.error('Error loading teams:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLeagues();


    }, []);

    if (loading) return <div>Loading leagues...</div>;

    return (
        <Container fluid>
            <Row>
                {/* <Col>
                    <ListGroup className="leagueListing">
                        {leaguesData.map((league: any) => (
                            <Link to={`/leagues/${league.id}`} key={league.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <ListGroup.Item className="leagueListingItem hover-highlight" key={league.id}>
                                    <Image src={league.logo} alt={league.name} fluid style={{ objectFit: 'contain', height: '50px', width: '50px', marginRight: '10px' }} />
                                    {league.country + " " + league.name}

                                </ListGroup.Item>
                            </Link>
                        ))}
                    </ListGroup>
                </Col> */}
                {leaguesData.map((league: any) => (
                    <Col xs={4} sm={4} md={3} lg={2} key={league.id} className="mb-4">
                        <Card
                            onClick={() => navigate(`/leagues/${league.id}`)}
                            className="h-100 d-flex flex-column"
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="league-image-wrapper">
                                <Card.Img
                                    variant="top"
                                    src={league.logo}
                                    alt={league.name}
                                />
                            </div>
                            <Card.Body className="text-center p-2 mt-auto">
                                <Card.Title className="fw-semibold mb-1 fs-6">
                                    {league.name}
                                </Card.Title>
                                <Card.Text className="text-muted small">
                                    {league.country}
                                </Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>

                    // <Link to={`/leagues/${league.id}`} key={league.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    //     <ListGroup.Item className="leagueListingItem hover-highlight" key={league.id}>
                    //         <Image src={league.logo} alt={league.name} fluid style={{ objectFit: 'contain', height: '50px', width: '50px', marginRight: '10px' }} />
                    //         {league.country + " " + league.name}

                    //     </ListGroup.Item>
                    // </Link>
                ))}
            </Row>

        </Container>




    );
}



export default LeagueListing;