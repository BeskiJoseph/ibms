import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import PrivateRoute from './components/Auth/PrivateRoute';
import Login from './components/Auth/Login';
import Navbar from './components/Layout/Navbar';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import StaffDashboard from './components/Dashboard/StaffDashboard';
import InventoryList from './components/Inventory/InventoryList';
import InventoryForm from './components/Inventory/InventoryForm';
import CreateBill from './components/Billing/CreateBill';
import BillList from './components/Billing/BillList';
import Invoice from './components/Billing/Invoice';
import UserList from './components/Users/UserList';
import UserForm from './components/Users/UserForm';

const DashboardRouter = () => {
    const { user } = useContext(AuthContext);

    if (!user) return null;

    return user.role === 'Admin' ? <AdminDashboard /> : <StaffDashboard />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="App">
                    <Navbar />
                    <Routes>
                        <Route path="/login" element={<Login />} />

                        <Route
                            path="/"
                            element={
                                <PrivateRoute>
                                    <DashboardRouter />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/inventory"
                            element={
                                <PrivateRoute>
                                    <InventoryList />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/inventory/new"
                            element={
                                <PrivateRoute allowedRoles={['Admin']}>
                                    <InventoryForm />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/inventory/edit/:id"
                            element={
                                <PrivateRoute allowedRoles={['Admin']}>
                                    <InventoryForm />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/billing"
                            element={
                                <PrivateRoute>
                                    <CreateBill />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/bills"
                            element={
                                <PrivateRoute>
                                    <BillList />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/bills/:id"
                            element={
                                <PrivateRoute>
                                    <Invoice />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/users"
                            element={
                                <PrivateRoute allowedRoles={['Admin']}>
                                    <UserList />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/users/new"
                            element={
                                <PrivateRoute allowedRoles={['Admin']}>
                                    <UserForm />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/users/:id/edit"
                            element={
                                <PrivateRoute allowedRoles={['Admin']}>
                                    <UserForm />
                                </PrivateRoute>
                            }
                        />

                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
