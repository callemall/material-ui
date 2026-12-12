import * as React from 'react';
import { styled } from '@mui/material/styles';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import TagFacesIcon from '@mui/icons-material/TagFaces';

interface ChipData {
  key: number;
  label: string;
}

const ListItem = styled('li')(({ theme }) => ({
  margin: theme.spacing(0.5),
}));

export default function ChipsArray() {
  // @focus-start @padding 1
  const [chipData, setChipData] = React.useState<readonly ChipData[]>([
    { key: 0, label: 'Angular' },
    { key: 1, label: 'jQuery' },
    { key: 2, label: 'Polymer' },
    { key: 3, label: 'React' },
    { key: 4, label: 'Vue.js' },
  ]);
  const chipRefs = React.useRef<Record<number, HTMLDivElement | null>>({});

  const handleDelete = (chipToDelete: ChipData) => (event: React.SyntheticEvent) => {
    // Move focus before the chip leaves the page.
    const deletableChips = chipData.filter((chip) => chip.label !== 'React');
    const index = deletableChips.indexOf(chipToDelete);
    const chipToFocus = deletableChips[index + 1] ?? deletableChips[index - 1];
    if (event.type === 'keyup' && chipToFocus) {
      chipRefs.current[chipToFocus.key]?.focus();
    }

    setChipData((chips) => chips.filter((chip) => chip.key !== chipToDelete.key));
  };

  return (
    <Paper
      sx={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        listStyle: 'none',
        p: 0.5,
        m: 0,
      }}
      component="ul"
    >
      {chipData.map((data) => {
        let icon;

        if (data.label === 'React') {
          icon = <TagFacesIcon />;
        }

        return (
          <ListItem key={data.key}>
            <Chip
              ref={(node) => {
                chipRefs.current[data.key] = node;
              }}
              icon={icon}
              label={data.label}
              onDelete={data.label === 'React' ? undefined : handleDelete(data)}
            />
          </ListItem>
        );
      })}
    </Paper>
  );
  // @focus-end
}
