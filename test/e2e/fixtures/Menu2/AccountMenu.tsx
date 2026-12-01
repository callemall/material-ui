import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';

// The AccountMenu2 demo with a static trigger id: React 17 has no `React.useId`.
export default function AccountMenu() {
  return (
    <Menu2>
      <Menu2Trigger
        render={
          <Tooltip title="Account settings">
            <IconButton id="account-menu-trigger" size="small">
              <Avatar sx={{ width: 32, height: 32 }}>M</Avatar>
            </IconButton>
          </Tooltip>
        }
      />
      <Menu2Popup align="end" sideOffset={4}>
        <Menu2Item>Profile</Menu2Item>
        <Menu2Item>My account</Menu2Item>
        <Menu2Item>Logout</Menu2Item>
      </Menu2Popup>
    </Menu2>
  );
}
