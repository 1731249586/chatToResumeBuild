import { Form, FormSection } from "components/ResumeForm/Form";
import {
  BulletListTextarea,
  Input,
} from "components/ResumeForm/Form/InputGroup";
import { BulletListIconButton } from "components/ResumeForm/Form/IconButton";
import type { CreateHandleChangeArgsWithDescriptions } from "components/ResumeForm/types";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import { changeEducations, selectEducations } from "lib/redux/resumeSlice";
import type { ResumeEducation } from "lib/redux/types";
import {
  changeShowBulletPoints,
  selectShowBulletPoints,
} from "lib/redux/settingsSlice";

export const EducationsForm = () => {
  const educations = useAppSelector(selectEducations);
  const dispatch = useAppDispatch();
  const showDelete = educations.length > 1;
  const form = "educations";
  const showBulletPoints = useAppSelector(selectShowBulletPoints(form));

  return (
    <Form form={form} addButtonText="添加教育经历">
      {educations.map(({ school, degree, major, gpa, date, ranking, awards, descriptions }, idx) => {
        const handleEducationChange = (
          ...[
            field,
            value,
          ]: CreateHandleChangeArgsWithDescriptions<ResumeEducation>
        ) => {
          dispatch(changeEducations({ idx, field, value } as any));
        };

        const handleShowBulletPoints = (value: boolean) => {
          dispatch(changeShowBulletPoints({ field: form, value }));
        };

        const showMoveUp = idx !== 0;
        const showMoveDown = idx !== educations.length - 1;

        return (
          <FormSection
            key={idx}
            form="educations"
            idx={idx}
            showMoveUp={showMoveUp}
            showMoveDown={showMoveDown}
            showDelete={showDelete}
            deleteButtonTooltipText="删除教育经历"
          >
            <Input
              label="学校"
              labelClassName="col-span-4"
              name="school"
              placeholder="清华大学"
              value={school}
              onChange={handleEducationChange}
            />
            <Input
              label="时间"
              labelClassName="col-span-2"
              name="date"
              placeholder="2018年5月"
              value={date}
              onChange={handleEducationChange}
            />
            <Input
              label="学位 & 专业"
              labelClassName="col-span-4"
              name="degree"
              placeholder="计算机科学学士"
              value={degree}
              onChange={handleEducationChange}
            />
            <Input
              label="主修专业"
              labelClassName="col-span-4"
              name="major"
              placeholder="计算机科学与技术"
              value={major}
              onChange={handleEducationChange}
            />
            <Input
              label="GPA"
              labelClassName="col-span-2"
              name="gpa"
              placeholder="3.81"
              value={gpa}
              onChange={handleEducationChange}
            />
            <Input
              label="专业排名"
              labelClassName="col-span-2"
              name="ranking"
              placeholder="前10%"
              value={ranking}
              onChange={handleEducationChange}
            />
            <Input
              label="荣誉奖励"
              labelClassName="col-span-4"
              name="awards"
              placeholder="校级一等奖学金、优秀毕业生等"
              value={awards}
              onChange={handleEducationChange}
            />
            <div className="relative col-span-full">
              <BulletListTextarea
                label="其他信息（可选）"
                labelClassName="col-span-full"
                name="descriptions"
                placeholder="列出其他活动、课程、获奖等"
                value={descriptions}
                onChange={handleEducationChange}
                showBulletPoints={showBulletPoints}
              />
              <div className="absolute left-[15.6rem] top-[0.07rem]">
                <BulletListIconButton
                  showBulletPoints={showBulletPoints}
                  onClick={handleShowBulletPoints}
                />
              </div>
            </div>
          </FormSection>
        );
      })}
    </Form>
  );
};
