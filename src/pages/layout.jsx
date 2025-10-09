import { Outlet } from "react-router-dom";

export default function LayoutHome() {

    return (
        <div>
            <Content>
                <Outlet />
            </Content>
            
        </div>
    )
}