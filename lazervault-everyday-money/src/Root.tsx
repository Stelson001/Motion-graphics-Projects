import React from 'react'; import {Still} from 'remotion'; import {FRAMES} from './frames';
export const Root: React.FC = () => <>{Object.entries(FRAMES).map(([id, F]) => <Still key={id} id={id} component={F} width={1080} height={1920} />)}</>;
