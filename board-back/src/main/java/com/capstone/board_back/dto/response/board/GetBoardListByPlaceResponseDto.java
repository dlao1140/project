package com.capstone.board_back.dto.response.board;

import com.capstone.board_back.common.ResponseCode;
import com.capstone.board_back.common.ResponseMessage;
import com.capstone.board_back.dto.response.ResponseDto;
import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;

@Getter
public class GetBoardListByPlaceResponseDto extends ResponseDto {

    private List<BoardListItemResponseDto> placeBoardList;

    private GetBoardListByPlaceResponseDto(List<BoardListItemResponseDto> boardListItemResponseDtos) {
        super(ResponseCode.SUCCESS, ResponseMessage.SUCCESS);
        this.placeBoardList = boardListItemResponseDtos;
    }

    public static ResponseEntity<GetBoardListByPlaceResponseDto> success(List<BoardListItemResponseDto> boardListItemResponseDtos) {
        GetBoardListByPlaceResponseDto result = new GetBoardListByPlaceResponseDto(boardListItemResponseDtos);
        return ResponseEntity.status(HttpStatus.OK).body(result);
    }
}
