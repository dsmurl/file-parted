import React, {Component} from 'react';
import { BrowserRouter, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import '../node_modules/react-toastify/dist/ReactToastify.min.css'

import './App.css';

import Header from './components/Header';
import Footer from './components/Footer';
import FileListPage from './pages/FileListPage';
import AboutPage from './pages/AboutPage';
import FileViewerPage from "./pages/FileViewerPage";

class App extends Component {
    render() {
        return (
            <div className="App">
                <div>
                    <BrowserRouter>
                        <div>
                            <Header/>
                            <ToastContainer
                                position="bottom-center"
                                autoClose={3000}
                                hideProgressBar={false}
                                newestOnTop={false}
                                closeOnClick
                                rtl={false}
                                pauseOnVisibilityChange
                                draggable={false}
                                pauseOnHover={false}
                                toastClassName="toastContainer"
                            />
                            <div className="mainContainer">
                                <Route exact path="/" component={FileListPage}/>
                                <Route exact path="/about" component={AboutPage}/>
                                <Route exact path="/fileViewer" component={FileViewerPage}/>
                            </div>
                        </div>
                    </BrowserRouter>
                    <Footer/>
                </div>

                {/*language=CSS*/}
                <style>
                    {`
                        .mainContainer {
                            user-select: none;
                        }

                        .toastContainer {
                            border-radius:4px;
                        }
                    `}
                </style>
            </div>
        );
    }
}

export default App;
