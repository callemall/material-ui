import Button from '@mui/material/Button';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2CheckboxItem from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2Group from '@mui/material/Unstable_Menu2Group';
import Menu2GroupLabel from '@mui/material/Unstable_Menu2GroupLabel';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2LinkItem from '@mui/material/Unstable_Menu2LinkItem';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import Menu2RadioItem from '@mui/material/Unstable_Menu2RadioItem';
import Menu2Separator from '@mui/material/Unstable_Menu2Separator';
import Menu2Submenu from '@mui/material/Unstable_Menu2Submenu';
import Menu2SubmenuPopup from '@mui/material/Unstable_Menu2SubmenuPopup';
import Menu2SubmenuTrigger from '@mui/material/Unstable_Menu2SubmenuTrigger';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';

export default function Menu2Consumer() {
  return (
    <Menu2>
      <Menu2Trigger render={<Button>Project actions</Button>} />
      <Menu2Popup>
        <Menu2Group>
          <Menu2GroupLabel>Projects</Menu2GroupLabel>
          <Menu2Item>Open project</Menu2Item>
          <Menu2LinkItem href="/projects">All projects</Menu2LinkItem>
          <Menu2CheckboxItem defaultChecked>Show archived</Menu2CheckboxItem>
        </Menu2Group>
        <Menu2Separator />
        <Menu2Submenu>
          <Menu2SubmenuTrigger>View</Menu2SubmenuTrigger>
          <Menu2SubmenuPopup>
            <Menu2RadioGroup defaultValue="list">
              <Menu2RadioItem value="list">List</Menu2RadioItem>
              <Menu2RadioItem value="grid">Grid</Menu2RadioItem>
            </Menu2RadioGroup>
          </Menu2SubmenuPopup>
        </Menu2Submenu>
      </Menu2Popup>
    </Menu2>
  );
}

// @ts-expect-error A trigger requires a render prop.
<Menu2Trigger />;
