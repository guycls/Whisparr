import _ from 'lodash';
import React, { Component, ReactNode } from 'react';
import ReactMeasure from 'react-measure';

interface MeasureProps {
  whitelist?: string[];
  blacklist?: string[];
  includeMargin?: boolean;
  children?: ReactNode;
  onMeasure(size: { width: number; height: number }): void;
}

class Measure extends Component<MeasureProps> {
  onMeasure = _.debounce(
    (payload) => {
      this.props.onMeasure(payload);
    },
    250,
    { leading: true, trailing: false }
  );

  //
  // Lifecycle

  componentWillUnmount() {
    this.onMeasure.cancel();
  }

  //
  // Render

  render() {
    return <ReactMeasure {...this.props} />;
  }
}

export default Measure;
