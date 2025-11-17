import SoccerField from "./components/SoccerField";
import "./App.css";
import "./styles/ModernTabs.css";
import { BrowserRouter, Routes, Link, Route, Navigate } from "react-router-dom";
import LeagueListing from "./screens/LeagueListing";
import { Button } from "react-bootstrap";
import FixtureListing from "./screens/FixturesListing";
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';


function App() {
  const props = {
    // fixtureId: 1073555,
    // baseURL: "http://192.168.1.38:8000/api",
    // baseURL: "http://allaxetone.nas.lo/api",
    baseURL: "https://allaxetone.com/api",
    // baseURL: "http://localhost:8000/api",
    // teamId: 575
  }



  return (
    <BrowserRouter>
      {/* Navigation */}
      {/* <nav>
        <Link to="/">Home</Link> |{" "}
        <Link to="/leagues">League Listing</Link> |{" "}
        <Link to="/contact">Contact</Link>
      </nav> */}
      <Navbar expand="lg" className="bg-body-tertiary" data-bs-theme="dark">
        <Container>
          <Navbar.Brand href="/leagues">Allaxetone</Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/leagues">
                League Listing
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Routes */}
      <Routes>

        <Route path="/" element={<Navigate to="/leagues" replace />} />
        <Route path="/leagues" element={<LeagueListing baseURL={props.baseURL} />} />
        <Route path="/leagues/:leagueId" element={<FixtureListing baseURL={props.baseURL} />} />
        {/* <Route path="/leagues/:leagueId/fixtures/:fixtureId" element={<TeamListing  />} /> */}
        <Route path="/leagues/:leagueId/fixtures/:fixtureId/teams/:teamId" element={<SoccerField baseURL={props.baseURL} />} />

        {/* <Route path="/contact" element={<Contact />} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;