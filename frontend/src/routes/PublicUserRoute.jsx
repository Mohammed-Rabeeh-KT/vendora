import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function PublicUserRoute({ children }) {
  const { token, user } = useSelector((state) => state.auth);

  if (token && user?.role === "admin") {
    return <Navigate to="/admin/users" replace />;
  }

  return children;
}

export default PublicUserRoute;
