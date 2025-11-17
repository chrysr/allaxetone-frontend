// import ListGroup from 'react-bootstrap/ListGroup';
import { useEffect, useState } from 'react';
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { Accordion, Card, Col, Container, ListGroup, Row, Spinner } from "react-bootstrap";
import AccordionHeader from 'react-bootstrap/esm/AccordionHeader';
import Image from 'react-bootstrap/Image';
import React, { Suspense } from "react";
import { LazyLoadImage } from 'react-lazy-load-image-component';




const getHumanReadableDate = function (timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleString("en-GR", {
        weekday: "short",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

const getHumanReadableTime = function (timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleString("en-GR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
}

function FixtureListing({ baseURL }: { baseURL?: string; }) {
    const { leagueId } = useParams();



    const [loading, setLoading] = useState(true);
    const [fixturesData, setFixturesData] = useState<any[]>([]);
    const [activeKey, setActiveKey] = useState<string | null | string[] | undefined>(null); // nothing expanded at first
    const [expandedFixtureId, setExpandedFixtureId] = useState<string | null>(null);

    const handleSelect = (eventKey: string | string[] | null | undefined) => {
        const newActiveKey = activeKey === eventKey ? null : eventKey;
        setActiveKey(newActiveKey);

        if (newActiveKey !== null) {
            // console.log(`Expanded item: ${newActiveKey}`);
            setExpandedFixtureId(String(newActiveKey));
            const fixture = fixturesData.find(f => String(f.id) === String(newActiveKey));
            // console.log(fixture);

        } else {
            // console.log('All items collapsed');
        }


    };

    useEffect(() => {
        // Example API URLs (replace with your actual endpoints)
        const fetchFixtures = async () => {
            try {
                const [fixtures] = await Promise.all([
                    fetch(`${baseURL}/leagues/${leagueId}/nextfixtures`),

                ]);

                const [fixturesData] = await Promise.all([
                    fixtures.json(),
                ]);

                // console.log(fixturesData);
                setFixturesData(fixturesData);

            } catch (error) {
                console.error('Error loading teams:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFixtures();


    }, []);

    if (loading) return <div>Loading fixtures...</div>;

    return (
        <Container fluid>
            <Row>
                <Col>
                    <Accordion flush activeKey={activeKey} onSelect={handleSelect} className="fixturesListing">
                        <ListGroup as="div" className="shadow-sm rounded-lg overflow-hidden">
                            {fixturesData.map((fixture, idx) => (
                                <Accordion.Item eventKey={String(fixture.id)} key={String(fixture.id)}>
                                    <AccordionHeader>
                                        <div className="flex flex-col">
                                            <div className="font-medium">{fixture.homeTeamName + " - " + fixture.awayTeamName}</div>

                                        </div>
                                    </AccordionHeader>
                                    <Accordion.Body >
                                        <Card body className="">
                                            <Row className="g-2">
                                                <Col className="d-flex justify-content-center align-items-center">
                                                    <div className="text-sm">{getHumanReadableDate(fixture.timestamp)}</div>

                                                </Col>
                                            </Row>
                                            <Row className="gy-2 mb-4">
                                                <Col className="d-flex justify-content-center align-items-center">
                                                    <div className="text-sm">{getHumanReadableTime(fixture.timestamp)}</div>

                                                </Col>
                                            </Row>
                                            <Row className="g-2 mb-4">

                                                <Col className="d-flex justify-content-center align-items-center">
                                                    <Link to={`/leagues/${leagueId}/fixtures/${fixture.id}/teams/${fixture.homeTeamId}`} >
                                                        <Suspense fallback={<Spinner animation="border" size="sm" />}>
                                                            <LazyLoadImage
                                                                src={baseURL + `/teams/${fixture.homeTeamId}/badge`}
                                                                alt="Home Team Photo"
                                                                className="hover-highlight"
                                                            ></LazyLoadImage>
                                                        </Suspense>
                                                    </Link>

                                                </Col>
                                                <Col className="d-flex justify-content-center align-items-center">
                                                    <Link to={`/leagues/${leagueId}/fixtures/${fixture.id}/teams/${fixture.awayTeamId}`} >
                                                        <Suspense fallback={<Spinner animation="border" size="sm" />}>
                                                            <LazyLoadImage
                                                                src={baseURL + `/teams/${fixture.awayTeamId}/badge`}
                                                                alt="Away Team Photo"
                                                                className="hover-highlight"
                                                            ></LazyLoadImage>
                                                        </Suspense>
                                                    </Link>

                                                </Col>
                                            </Row>
                                            <Row className="g-2">
                                                <Col className="d-flex justify-content-center align-items-center">
                                                    <div className="text-sm">{fixture.venueName}</div>

                                                </Col>
                                            </Row>
                                        </Card>
                                    </Accordion.Body>
                                </Accordion.Item>
                            ))}
                            {fixturesData.length === 0 && (
                                <ListGroup.Item as="div" className="p-3 text-center text-muted">
                                    No items
                                </ListGroup.Item>
                            )}
                        </ListGroup>
                    </Accordion>
                </Col>

            </Row>

        </Container>

    );
}



export default FixtureListing;